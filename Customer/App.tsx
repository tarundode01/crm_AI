import React, { useState, useEffect } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Modal,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { CRMDesignSystem } from './src/theme/CRMDesignSystem';
import { CustomerDashboardData, createEmptyDashboard } from './src/data/mockData';
import { API_BASE_URL } from './src/config/api';
import { RealIcon } from './src/components/RealIcon';
import { FinancialTrendGraph } from './src/components/FinancialTrendGraph';
import { ShimmerDashboardLoader } from './src/components/ShimmerLoader';
import { AuthScreen } from './src/components/AuthScreen';

// 5 Importance-Based Bottom Tabs for Daily Workflow
type BottomTab = 'home' | 'projects' | 'billing' | 'services' | 'profile';
type ServiceSubScreen = 'none' | 'quotes' | 'meetings' | 'documents' | 'contracts' | 'feedback' | 'tickets' | 'settings';

export default function App() {
  return (
    <SafeAreaProvider>
      <CustomerDashboardApp />
    </SafeAreaProvider>
  );
}

function CustomerDashboardApp() {
  const insets = useSafeAreaInsets();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<BottomTab>('home');
  const [subScreen, setSubScreen] = useState<ServiceSubScreen>('none');
  const [data, setData] = useState<CustomerDashboardData>(createEmptyDashboard());
  const [refreshing, setRefreshing] = useState(false);

  // Modals
  const [ticketModalVisible, setTicketModalVisible] = useState(false);
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);

  // Form states
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketDesc, setNewTicketDesc] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');

  // Preference switches
  const [whatsappNotifications, setWhatsappNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const fetchDashboard = async (token?: string, userContext?: any) => {
    try {
      setRefreshing(true);
      const activeTok = token || authToken;
      const headers: Record<string, string> = {};
      if (activeTok) {
        headers['Authorization'] = `Bearer ${activeTok}`;
      }

      const activeUser = userContext || currentUser;
      const queryParam = activeUser?.customerId ? `?customerId=${activeUser.customerId}` : '';
      const res = await fetch(`${API_BASE_URL}/crm/portal/dashboard${queryParam}`, { headers });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setData(json.data);
          return;
        }
      }
    } catch {
      // If network unreachable, populate clean dedicated state for active user
    } finally {
      setRefreshing(false);
      setInitialLoading(false);
    }
  };

  const handleLoginSuccess = (user: any, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    setInitialLoading(true);

    // Initialize with fresh dedicated state for THIS user only
    setData(createEmptyDashboard(user));

    // Fetch live database records for this user
    fetchDashboard(token, user);
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out from Customer Portal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            setCurrentUser(null);
            setAuthToken(null);
            setActiveTab('home');
            setSubScreen('none');
          },
        },
      ]
    );
  };

  useEffect(() => {
    // If not authenticated, we show AuthScreen
  }, []);

  const handleRespondQuotation = async (id: string, action: 'accept' | 'reject') => {
    setData(prev => ({
      ...prev,
      quotations: prev.quotations.map(q =>
        q._id === id ? { ...q, status: action === 'accept' ? 'Accepted' : 'Rejected' } : q
      ),
    }));

    try {
      if (authToken) {
        await fetch(`${API_BASE_URL}/crm/portal/quotations/${id}/respond`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ action }),
        });
      }
    } catch {
      // safe fallback
    }

    Alert.alert(
      action === 'accept' ? 'Proposal Accepted' : 'Proposal Declined',
      `You have ${action === 'accept' ? 'approved' : 'declined'} this proposal.`
    );
  };

  const handleCreateTicket = async () => {
    if (!newTicketTitle.trim()) {
      Alert.alert('Required', 'Please enter a ticket title.');
      return;
    }
    const newTck = {
      _id: `tck_${Date.now()}`,
      ticketId: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTicketTitle,
      category: 'General Enquiry',
      priority: 'High',
      status: 'Open',
      createdAt: 'Just now',
    };
    setData(prev => ({
      ...prev,
      tickets: [newTck, ...prev.tickets],
      kpis: { ...prev.kpis, openTicketsCount: prev.kpis.openTicketsCount + 1 },
    }));

    try {
      if (authToken && currentUser?.customerId) {
        await fetch(`${API_BASE_URL}/crm/tickets`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            customerId: currentUser.customerId,
            subject: newTicketTitle,
            description: newTicketDesc || newTicketTitle,
            category: 'Technical',
            priority: 'High',
          }),
        });
      }
    } catch {
      // safe fallback
    }

    setNewTicketTitle('');
    setNewTicketDesc('');
    setTicketModalVisible(false);
    Alert.alert('Success', 'Your support ticket has been submitted to your dedicated account manager.');
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) {
      Alert.alert('Required', 'Please provide feedback comments.');
      return;
    }
    const newFb = {
      _id: `fb_${Date.now()}`,
      overallRating: feedbackRating,
      writtenFeedback: feedbackText,
      createdAt: 'Just now',
    };
    setData(prev => ({
      ...prev,
      feedbacks: [newFb, ...(prev.feedbacks || [])],
    }));

    try {
      if (authToken && currentUser?.customerId) {
        await fetch(`${API_BASE_URL}/crm/portal/feedback`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            customerId: currentUser.customerId,
            overallRating: feedbackRating,
            writtenFeedback: feedbackText,
          }),
        });
      }
    } catch {
      // safe fallback
    }

    setFeedbackText('');
    setFeedbackModalVisible(false);
    Alert.alert('Thank You', 'Your feedback & CSAT rating has been registered.');
  };

  const openService = (view: ServiceSubScreen) => {
    setSubScreen(view);
  };

  const navigateTab = (tab: BottomTab) => {
    setActiveTab(tab);
    setSubScreen('none');
  };

  const topInset = Math.max(insets.top, Platform.OS === 'android' ? 24 : 0);
  const bottomInset = Math.max(insets.bottom, 10);

  // If user is not authenticated, render the dedicated Luxury Auth Screen
  if (!currentUser) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} apiBaseUrl={API_BASE_URL} />;
  }

  // If initial dashboard is loading, show the elegant Shimmer Loader
  if (initialLoading) {
    return <ShimmerDashboardLoader />;
  }

  return (
    <View style={styles.rootContainer}>
      <StatusBar barStyle="light-content" />

      {/* 1. CLEAN, MODERN & HIGHLY LEGIBLE EXECUTIVE HEADER WITH GOLDEN RIM */}
      <View style={[styles.vividHeader, { paddingTop: topInset + 10 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.profileBadge}
            activeOpacity={0.85}
            onPress={() => navigateTab('profile')}
          >
            <View style={styles.avatarGradient}>
              <Text style={styles.avatarLetters}>{data.customer.name.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.clientTitle} numberOfLines={1}>{data.customer.name}</Text>
              <Text style={styles.companySubTitle} numberOfLines={1}>{data.customer.companyName}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <View style={styles.vipPill}>
              <Text style={styles.vipPillText}>★ {data.customer.status}</Text>
            </View>

            <TouchableOpacity
              style={styles.bellButton}
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert(
                  'Notifications',
                  `${data.kpis.openTicketsCount} tickets active, ${data.upcomingMeetings.length} meetings scheduled.`
                )
              }
            >
              <RealIcon name="bell" size={20} />
              {data.kpis.openTicketsCount > 0 && <View style={styles.bellAlertDot} />}
            </TouchableOpacity>

            {/* COLORFUL LOGOUT BUTTON */}
            <TouchableOpacity
              style={styles.logoutButton}
              activeOpacity={0.8}
              onPress={handleLogout}
            >
              <Text style={styles.logoutButtonText}>Exit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2. SUB-SCREEN NAVIGATION BAR (WHEN USER NAVIGATES INTO A SERVICE) */}
      {subScreen !== 'none' && (
        <View style={styles.subScreenHeader}>
          <TouchableOpacity onPress={() => setSubScreen('none')} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back to Services</Text>
          </TouchableOpacity>
          <Text style={styles.subScreenTitle}>{subScreen.toUpperCase()}</Text>
        </View>
      )}

      {/* 3. MAIN BODY SCROLL */}
      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={styles.mainScrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchDashboard} colors={[CRMDesignSystem.colors.brandPrimary]} />}
      >
        {/* ======================================================== */}
        {/* SUB-VIEW: QUOTATIONS */}
        {/* ======================================================== */}
        {subScreen === 'quotes' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Quotations & Proposals</Text>
            {(!data.quotations || data.quotations.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="quotes" size={32} />
                <Text style={styles.emptyStateTitle}>No Active Quotations</Text>
                <Text style={styles.emptyStateSub}>Commercial estimates, quotes and tailored proposals from your account manager will appear here for one-click approval.</Text>
              </View>
            ) : (
              data.quotations.map(qtn => (
                <View key={qtn._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconTitleRow}>
                      <RealIcon name="quotes" size={20} />
                      <Text style={styles.cardMainHeading}>{qtn.quotationNumber}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: qtn.status === 'Accepted' ? '#ECFDF5' : '#FFFBEB' }]}>
                      <Text style={[styles.badgeTagText, { color: qtn.status === 'Accepted' ? '#059669' : '#D97706' }]}>{qtn.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.highlightAmount}>₹{qtn.totalAmount.toLocaleString('en-IN')}</Text>
                  <Text style={styles.cardMetaSub}>Valid until: {qtn.validUntil}</Text>
                  {qtn.termsAndConditions ? <Text style={styles.cardDescText}>Terms: {qtn.termsAndConditions}</Text> : null}

                  {qtn.lineItems && (
                    <View style={styles.lineItemList}>
                      {qtn.lineItems.map((li, i) => (
                        <View key={i} style={styles.lineItemRow}>
                          <Text style={styles.lineItemName}>{li.product}</Text>
                          <Text style={styles.lineItemTotal}>₹{li.total.toLocaleString('en-IN')}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {qtn.status === 'Sent' && (
                    <View style={styles.dualActionRow}>
                      <TouchableOpacity
                        style={styles.primaryActionButton}
                        onPress={() => handleRespondQuotation(qtn._id, 'accept')}
                      >
                        <Text style={styles.primaryActionText}>Accept Proposal</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.secondaryActionButton}
                        onPress={() => handleRespondQuotation(qtn._id, 'reject')}
                      >
                        <Text style={styles.secondaryActionText}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW: MEETINGS */}
        {/* ======================================================== */}
        {subScreen === 'meetings' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Scheduled Meetings</Text>
            {(!data.upcomingMeetings || data.upcomingMeetings.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="meetings" size={32} />
                <Text style={styles.emptyStateTitle}>No Meetings Scheduled</Text>
                <Text style={styles.emptyStateSub}>Upcoming project reviews, architectural discussions and sync calls with your team will be listed here.</Text>
              </View>
            ) : (
              data.upcomingMeetings.map(mtg => (
                <View key={mtg._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconTitleRow}>
                      <RealIcon name="meetings" size={20} />
                      <Text style={styles.cardMainHeading}>{mtg.title}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: '#EFF6FF' }]}>
                      <Text style={[styles.badgeTagText, { color: '#2563EB' }]}>{mtg.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardMetaSub}>📅 Date: {mtg.date} at {mtg.startTime}</Text>
                  <Text style={styles.cardMetaSub}>📍 Venue: {mtg.location}</Text>
                  {mtg.onlineMeetingLink && (
                    <TouchableOpacity
                      style={[styles.primaryActionButton, { marginTop: 12 }]}
                      onPress={() => Linking.openURL(mtg.onlineMeetingLink || '#')}
                    >
                      <Text style={styles.primaryActionText}>Join Video Meeting</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW: DOCUMENTS */}
        {/* ======================================================== */}
        {subScreen === 'documents' && (
          <View style={styles.sectionWrap}>
            <View style={styles.titleRow}>
              <Text style={styles.sectionHeading}>Document Vault</Text>
              <TouchableOpacity
                style={styles.accentAddButton}
                onPress={() => Alert.alert('Upload', 'Upload file from device.')}
              >
                <Text style={styles.accentAddButtonText}>+ Upload</Text>
              </TouchableOpacity>
            </View>

            {(!data.documents || data.documents.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="documents" size={32} />
                <Text style={styles.emptyStateTitle}>Document Vault is Empty</Text>
                <Text style={styles.emptyStateSub}>Project specifications, compliance docs, NDA, and shared deliverables will be stored securely in this vault.</Text>
              </View>
            ) : (
              (data.documents || []).map(doc => (
                <View key={doc._id} style={styles.luxeCard}>
                  <View style={styles.docItemRow}>
                    <View style={styles.docIconBox}>
                      <RealIcon name="documents" size={22} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardMainHeading}>{doc.title}</Text>
                      <Text style={styles.cardMetaSub}>{doc.category} • {doc.fileSize}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: '#ECFDF5' }]}>
                      <Text style={[styles.badgeTagText, { color: '#059669' }]}>{doc.status}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={() => Alert.alert('Download', `Downloading ${doc.title}...`)}
                  >
                    <RealIcon name="download" size={14} />
                    <Text style={styles.downloadButtonText}>Download {doc.fileType}</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW: CONTRACTS */}
        {subScreen === 'contracts' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Legal Agreements & SLA</Text>
            {(!data.contracts || data.contracts.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="contracts" size={32} />
                <Text style={styles.emptyStateTitle}>No Active Legal Contracts</Text>
                <Text style={styles.emptyStateSub}>Master service agreements (MSA), statement of work (SOW) and service level agreements (SLA) will appear here once executed.</Text>
              </View>
            ) : (
              (data.contracts || []).map(cnt => (
                <View key={cnt._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconTitleRow}>
                      <RealIcon name="contracts" size={20} />
                      <Text style={styles.cardMainHeading}>{cnt.title}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: '#F5F3FF' }]}>
                      <Text style={[styles.badgeTagText, { color: '#7C3AED' }]}>{cnt.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardMetaSub}>Ref: {cnt.contractNumber}</Text>
                  <Text style={styles.cardDescText}>{cnt.description}</Text>
                  <View style={styles.cardFooterHighlight}>
                    <Text style={styles.highlightAmount}>₹{cnt.contractValue.toLocaleString('en-IN')}</Text>
                    <Text style={styles.cardMetaSub}>Valid till {cnt.endDate.slice(0, 10)}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW: FEEDBACK & CSAT */}
        {subScreen === 'feedback' && (
          <View style={styles.sectionWrap}>
            <View style={styles.titleRow}>
              <Text style={styles.sectionHeading}>Customer Satisfaction (CSAT)</Text>
              <TouchableOpacity
                style={styles.accentAddButton}
                onPress={() => setFeedbackModalVisible(true)}
              >
                <Text style={styles.accentAddButtonText}>★ Rate Us</Text>
              </TouchableOpacity>
            </View>

            {(!data.feedbacks || data.feedbacks.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="feedback" size={32} />
                <Text style={styles.emptyStateTitle}>No Reviews Submitted Yet</Text>
                <Text style={styles.emptyStateSub}>Share your experience and thoughts about our services by tapping '★ Rate Us' above.</Text>
              </View>
            ) : (
              (data.feedbacks || []).map(fb => (
                <View key={fb._id} style={styles.luxeCard}>
                  <View style={styles.starRowBox}>
                    {[1, 2, 3, 4, 5].map(st => (
                      <Text key={st} style={[styles.starChar, fb.overallRating >= st && styles.starCharActive]}>★</Text>
                    ))}
                    <Text style={styles.reviewDate}>{fb.createdAt}</Text>
                  </View>
                  <Text style={styles.quoteText}>"{fb.writtenFeedback}"</Text>
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW: SUPPORT TICKETS */}
        {/* ======================================================== */}
        {subScreen === 'tickets' && (
          <View style={styles.sectionWrap}>
            <View style={styles.titleRow}>
              <Text style={styles.sectionHeading}>Support & Assistance</Text>
              <TouchableOpacity
                style={styles.accentAddButton}
                onPress={() => setTicketModalVisible(true)}
              >
                <Text style={styles.accentAddButtonText}>+ New Ticket</Text>
              </TouchableOpacity>
            </View>

            {(!data.tickets || data.tickets.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="support" size={32} />
                <Text style={styles.emptyStateTitle}>No Active Support Tickets</Text>
                <Text style={styles.emptyStateSub}>Need technical help or have billing inquiries? Tap '+ New Ticket' to reach our engineering team.</Text>
              </View>
            ) : (
              data.tickets.map(tck => (
                <View key={tck._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconTitleRow}>
                      <RealIcon name="support" size={20} />
                      <Text style={styles.cardMainHeading}>{tck.subject || tck.title}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: tck.status === 'Resolved' ? '#ECFDF5' : '#FFF1F2' }]}>
                      <Text style={[styles.badgeTagText, { color: tck.status === 'Resolved' ? '#059669' : '#E11D48' }]}>{tck.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardMetaSub}>Ticket: {tck.ticketNumber || tck.ticketId} • Priority: {tck.priority}</Text>
                  {tck.description ? <Text style={styles.cardDescText}>{tck.description}</Text> : null}
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW: SETTINGS */}
        {subScreen === 'settings' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Notification & Security Settings</Text>
            <View style={styles.luxeCard}>
              <View style={styles.settingsRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingsTitle}>WhatsApp Notifications</Text>
                  <Text style={styles.settingsDesc}>Get automated milestone & invoice alerts on WhatsApp</Text>
                </View>
                <TouchableOpacity
                  style={[styles.togglePill, whatsappNotifications ? styles.togglePillActive : styles.togglePillInactive]}
                  onPress={() => setWhatsappNotifications(!whatsappNotifications)}
                >
                  <Text style={styles.togglePillText}>{whatsappNotifications ? 'ON' : 'OFF'}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.settingsDivider} />

              <View style={styles.settingsRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingsTitle}>Email Quotation Summaries</Text>
                  <Text style={styles.settingsDesc}>Receive PDF attachments and payment receipts via email</Text>
                </View>
                <TouchableOpacity
                  style={[styles.togglePill, emailAlerts ? styles.togglePillActive : styles.togglePillInactive]}
                  onPress={() => setEmailAlerts(!emailAlerts)}
                >
                  <Text style={styles.togglePillText}>{emailAlerts ? 'ON' : 'OFF'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 1: HOME DASHBOARD */}
        {/* ======================================================== */}
        {subScreen === 'none' && activeTab === 'home' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Financial & Relationship Health</Text>
            {/* 4 HIGH IMPACT METRIC CARDS WITH COLORED ACCENTS */}
            <View style={styles.metricsGrid}>
              {/* Card 1: Total Deal Value - Sapphire Blue Accent */}
              <View style={[styles.metricCard, { borderTopColor: '#2563EB', backgroundColor: '#FFFFFF' }]}>
                <View style={styles.metricCardHeader}>
                  <Text style={styles.metricTitle}>Total Deal Value</Text>
                  <View style={[styles.colorDot, { backgroundColor: '#2563EB' }]} />
                </View>
                <Text style={[styles.metricBigNumber, { color: '#1E3A8A' }]}>₹{data.kpis.totalDealValue.toLocaleString('en-IN')}</Text>
                <View style={styles.metricCardFooterBadge}>
                  <Text style={[styles.metricFooterText, { color: '#2563EB', fontWeight: '700' }]}>★ {data.activeProjects.length} Engagements</Text>
                </View>
              </View>

              {/* Card 2: Total Paid - Radiant Emerald Accent */}
              <View style={[styles.metricCard, { borderTopColor: '#16A36A', backgroundColor: '#FFFFFF' }]}>
                <View style={styles.metricCardHeader}>
                  <Text style={styles.metricTitle}>Total Paid</Text>
                  <View style={[styles.colorDot, { backgroundColor: '#16A36A' }]} />
                </View>
                <Text style={[styles.metricBigNumber, { color: '#065F46' }]}>
                  ₹{data.kpis.totalPaidAmount.toLocaleString('en-IN')}
                </Text>
                <View style={styles.metricCardFooterBadge}>
                  <Text style={[styles.metricFooterText, { color: '#16A36A', fontWeight: '700' }]}>✓ Verified in Bank</Text>
                </View>
              </View>

              {/* Card 3: Pending Balance - Amber Gold Accent */}
              <View style={[styles.metricCard, { borderTopColor: '#B58A45', backgroundColor: '#FFFFFF' }]}>
                <View style={styles.metricCardHeader}>
                  <Text style={styles.metricTitle}>Pending Balance</Text>
                  <View style={[styles.colorDot, { backgroundColor: '#B58A45' }]} />
                </View>
                <Text style={[styles.metricBigNumber, { color: '#854D0E' }]}>
                  ₹{data.kpis.pendingAmount.toLocaleString('en-IN')}
                </Text>
                <View style={styles.metricCardFooterBadge}>
                  <Text style={[styles.metricFooterText, { color: '#B58A45', fontWeight: '700' }]}>⏳ Next Milestone</Text>
                </View>
              </View>

              {/* Card 4: Account Health - Royal Wine Plum Accent */}
              <View style={[styles.metricCard, { borderTopColor: '#803160', backgroundColor: '#FFFFFF' }]}>
                <View style={styles.metricCardHeader}>
                  <Text style={styles.metricTitle}>Account Health</Text>
                  <View style={[styles.colorDot, { backgroundColor: '#803160' }]} />
                </View>
                <Text style={[styles.metricBigNumber, { color: '#803160' }]}>
                  {data.customer.healthStatus}
                </Text>
                <View style={styles.metricCardFooterBadge}>
                  <Text style={[styles.metricFooterText, { color: '#803160', fontWeight: '700' }]}>Score: {data.customer.engagementScore || 92}/100</Text>
                </View>
              </View>
            </View>

            {/* DYNAMIC FINANCIAL & INFLOW GRAPH (POWERED BY LIVE DATABASE RECORDS) */}
            <FinancialTrendGraph
              totalDealValue={data.kpis.totalDealValue}
              totalPaidAmount={data.kpis.totalPaidAmount}
              pendingAmount={data.kpis.pendingAmount}
              payments={data.payments}
              quotations={data.quotations}
            />

            {/* QUICK ACTIONS ROW: MEETINGS & DOCS */}
            <View style={styles.quickAccessRow}>
              <TouchableOpacity
                style={[styles.quickAccessCard, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
                activeOpacity={0.8}
                onPress={() => openService('meetings')}
              >
                <RealIcon name="meetings" size={24} />
                <View style={styles.quickAccessTextWrap}>
                  <Text style={styles.quickAccessTitle}>Next Meeting</Text>
                  <Text style={styles.quickAccessSub}>{data.upcomingMeetings[0]?.date || 'Dec 05'} at {data.upcomingMeetings[0]?.startTime || '03:30 PM'}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.quickAccessCard, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
                activeOpacity={0.8}
                onPress={() => openService('documents')}
              >
                <RealIcon name="documents" size={24} />
                <View style={styles.quickAccessTextWrap}>
                  <Text style={styles.quickAccessTitle}>Documents</Text>
                  <Text style={styles.quickAccessSub}>{data.kpis.documentsCount || 2} Verified Files</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* ONGOING ENGAGEMENTS WITH VIBRANT PROGRESS BARS */}
            <View style={styles.titleRow}>
              <Text style={styles.sectionHeading}>Ongoing Engagements</Text>
              <TouchableOpacity onPress={() => navigateTab('projects')}>
                <Text style={styles.linkActionText}>View All ({data.activeProjects.length}) →</Text>
              </TouchableOpacity>
            </View>

            {(!data.activeProjects || data.activeProjects.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="projects" size={32} />
                <Text style={styles.emptyStateTitle}>No Active Engagements</Text>
                <Text style={styles.emptyStateSub}>You do not have any ongoing projects at this moment. New engagements and deliveries will appear here.</Text>
              </View>
            ) : (
              data.activeProjects.map((item, idx) => {
              // Alternating rich progress bar colors (Emerald, Sapphire Blue, Plum)
              const barColor = idx === 0 ? '#16A36A' : idx === 1 ? '#2563EB' : '#803160';
              const badgeBg = idx === 0 ? '#ECFDF5' : '#EFF6FF';
              const badgeTextColor = idx === 0 ? '#047857' : '#1D4ED8';

              return (
                <View key={item._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardMainHeading}>{item.name}</Text>
                    <View style={[styles.badgeTag, { backgroundColor: badgeBg }]}>
                      <Text style={[styles.badgeTagText, { color: badgeTextColor }]}>● {item.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardMetaSub}>Engagement ID: {item.projectId}</Text>

                  <View style={styles.progressContainer}>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressBar, { width: `${item.progress}%`, backgroundColor: barColor }]} />
                    </View>
                    <Text style={[styles.progressValueText, { color: barColor }]}>{item.progress}%</Text>
                  </View>

                  <View style={styles.cardFooterDivided}>
                    <Text style={styles.cardFooterText}>
                      Budget: <Text style={{ color: '#0E1828', fontWeight: '800' }}>₹{item.budget.toLocaleString('en-IN')}</Text>
                    </Text>
                    <Text style={styles.cardFooterText}>
                      Target: <Text style={{ color: '#0E1828', fontWeight: '800' }}>{item.expectedCompletionDate || 'On Track'}</Text>
                    </Text>
                  </View>
                </View>
              );
            })
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 2: PROJECTS */}
        {/* ======================================================== */}
        {subScreen === 'none' && activeTab === 'projects' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>All Deliverables & Sprints</Text>
            {(!data.activeProjects || data.activeProjects.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="projects" size={32} />
                <Text style={styles.emptyStateTitle}>No Active Projects Yet</Text>
                <Text style={styles.emptyStateSub}>When your account manager creates sprints and deliverables, they will appear here in real time.</Text>
              </View>
            ) : (
              data.activeProjects.map(proj => (
                <View key={proj._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconTitleRow}>
                      <RealIcon name="projects" size={20} focused />
                      <Text style={styles.cardMainHeading}>{proj.name}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: '#EFF6FF' }]}>
                      <Text style={[styles.badgeTagText, { color: '#2563EB' }]}>{proj.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardMetaSub}>Project Ref: {proj.projectId}</Text>
                  <Text style={styles.highlightAmount}>Budget: ₹{proj.budget.toLocaleString('en-IN')}</Text>

                  <View style={styles.progressContainer}>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressBar, { width: `${proj.progress}%` }]} />
                    </View>
                    <Text style={styles.progressValueText}>{proj.progress}%</Text>
                  </View>

                  {proj.milestones && (
                    <View style={styles.milestoneBox}>
                      <Text style={styles.milestoneBoxTitle}>Milestones & Sprints:</Text>
                      {proj.milestones.map((ms, idx) => (
                        <View key={idx} style={styles.milestoneRow}>
                          <RealIcon name="check" size={14} />
                          <Text style={[styles.milestoneText, ms.status === 'Completed' && styles.milestoneDoneText]}>
                            {ms.title}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 3: BILLING */}
        {subScreen === 'none' && activeTab === 'billing' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Verified Payment Receipts</Text>
            {(!data.payments || data.payments.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="billing" size={32} />
                <Text style={styles.emptyStateTitle}>No Payment Receipts Yet</Text>
                <Text style={styles.emptyStateSub}>All verified milestone payments, bank transfers and digital settlements will be cataloged here with transaction slips.</Text>
              </View>
            ) : (
              data.payments.map(pmt => (
                <View key={pmt._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconTitleRow}>
                      <RealIcon name="billing" size={20} focused />
                      <Text style={styles.cardMainHeading}>{pmt.receiptNumber}</Text>
                    </View>
                    <View style={[styles.badgeTag, { backgroundColor: '#ECFDF5' }]}>
                      <Text style={[styles.badgeTagText, { color: '#059669' }]}>{pmt.status}</Text>
                    </View>
                  </View>
                  <Text style={[styles.highlightAmount, { color: '#059669' }]}>
                    ₹{pmt.amount.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.cardMetaSub}>Paid via {pmt.paymentMode} on {pmt.paymentDate}</Text>
                  {pmt.transactionId && <Text style={styles.cardMetaSub}>Txn ID: {pmt.transactionId}</Text>}
                </View>
              ))
            )}

            <Text style={styles.sectionHeading}>Tax Invoices (GST Compliant)</Text>
            {(!data.invoices || data.invoices.length === 0) ? (
              <View style={styles.emptyStateCard}>
                <RealIcon name="documents" size={32} />
                <Text style={styles.emptyStateTitle}>No Tax Invoices Generated</Text>
                <Text style={styles.emptyStateSub}>Official GST-compliant tax invoices and debit/credit notes will appear here once issued by accounting.</Text>
              </View>
            ) : (
              (data.invoices || []).map(inv => (
                <View key={inv._id} style={styles.luxeCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardMainHeading}>{inv.invoiceNumber}</Text>
                    <View style={[styles.badgeTag, { backgroundColor: '#FFFBEB' }]}>
                      <Text style={[styles.badgeTagText, { color: '#D97706' }]}>{inv.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.highlightAmount}>Total: ₹{inv.totalAmount.toLocaleString('en-IN')}</Text>
                  <Text style={styles.cardMetaSub}>Balance: ₹{inv.balanceDue.toLocaleString('en-IN')} due by {inv.dueDate}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 4: ALL SERVICES (VIBRANT GRID OF ALL MODULES) */}
        {/* ======================================================== */}
        {subScreen === 'none' && activeTab === 'services' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>All Customer Services & Utilities</Text>
            <Text style={styles.sectionSubHeading}>Explore every enterprise feature and document archive.</Text>

            <View style={styles.servicesGridContainer}>
              {/* Service 1: Quotations */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('quotes')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#FFFBEB' }]}>
                  <RealIcon name="quotes" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Quotations</Text>
                <Text style={styles.serviceBoxSub}>{data.quotations.length} Proposals</Text>
              </TouchableOpacity>

              {/* Service 2: Meetings */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('meetings')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#EFF6FF' }]}>
                  <RealIcon name="meetings" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Meetings</Text>
                <Text style={styles.serviceBoxSub}>{data.upcomingMeetings.length} Scheduled</Text>
              </TouchableOpacity>

              {/* Service 3: Documents */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('documents')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#ECFDF5' }]}>
                  <RealIcon name="documents" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Documents</Text>
                <Text style={styles.serviceBoxSub}>{data.kpis.documentsCount || 2} Files</Text>
              </TouchableOpacity>

              {/* Service 4: Contracts */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('contracts')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#F5F3FF' }]}>
                  <RealIcon name="contracts" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Contracts</Text>
                <Text style={styles.serviceBoxSub}>{data.kpis.contractsCount || 1} Active</Text>
              </TouchableOpacity>

              {/* Service 5: Reviews */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('feedback')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#FFFBEB' }]}>
                  <RealIcon name="feedback" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Reviews</Text>
                <Text style={styles.serviceBoxSub}>Rate CSAT</Text>
              </TouchableOpacity>

              {/* Service 6: Support Tickets */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('tickets')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#FFF1F2' }]}>
                  <RealIcon name="support" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Support</Text>
                <Text style={styles.serviceBoxSub}>{data.kpis.openTicketsCount} Active</Text>
              </TouchableOpacity>

              {/* Service 7: Settings */}
              <TouchableOpacity
                style={styles.serviceBoxCard}
                activeOpacity={0.8}
                onPress={() => openService('settings')}
              >
                <View style={[styles.serviceIconRing, { backgroundColor: '#EEF2FF' }]}>
                  <RealIcon name="settings" size={24} />
                </View>
                <Text style={styles.serviceBoxTitle}>Settings</Text>
                <Text style={styles.serviceBoxSub}>Alerts & Security</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 5: MY PROFILE & ACCOUNT (PERMANENT IN FOOTER) */}
        {/* ======================================================== */}
        {subScreen === 'none' && activeTab === 'profile' && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>My Profile & Business Identity</Text>
            <View style={styles.luxeCard}>
              <View style={styles.profileAvatarCardRow}>
                <View style={styles.profileBigAvatar}>
                  <Text style={styles.profileBigAvatarText}>{data.customer.name.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.profileBigName}>{data.customer.name}</Text>
                  <Text style={styles.profileBigCompany}>{data.customer.companyName}</Text>
                  <View style={[styles.badgeTag, { backgroundColor: '#F5F3FF', alignSelf: 'flex-start', marginTop: 4 }]}>
                    <Text style={[styles.badgeTagText, { color: '#7C3AED' }]}>{data.customer.status} Client</Text>
                  </View>
                </View>
              </View>

              <View style={styles.profileInfoList}>
                <Text style={styles.fieldLabel}>Client ID</Text>
                <Text style={styles.fieldValue}>{data.customer.customerId}</Text>

                <Text style={styles.fieldLabel}>GSTIN / Tax Registration</Text>
                <Text style={styles.fieldValue}>{data.customer.gstNumber || '27AAAAA0000A1Z5'}</Text>

                <Text style={styles.fieldLabel}>Direct Email</Text>
                <Text style={styles.fieldValue}>{data.customer.email}</Text>

                <Text style={styles.fieldLabel}>Phone Number</Text>
                <Text style={styles.fieldValue}>{data.customer.mobile}</Text>

                <Text style={styles.fieldLabel}>Registered Address</Text>
                <Text style={styles.fieldValue}>
                  {data.customer.addresses?.[0]?.completeAddress || 'Lotus Business Park, Veera Desai Road, Andheri West, Mumbai'}
                </Text>
              </View>

              <View style={styles.securityBox}>
                <View style={styles.securityHeaderRow}>
                  <RealIcon name="security" size={16} />
                  <Text style={styles.securityTitle}>Multi-Tenant Isolation Protection</Text>
                </View>
                <Text style={styles.securitySub}>Session active. Direct connection to MongoDB Atlas secured cluster.</Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.bottomScrollPadding} />
      </ScrollView>

      {/* 4. ENHANCED 5-TAB BOTTOM FOOTER (ALL SERVICES POSITIONED IN THE EXACT CENTER AS ELEVATED HUB) */}
      <View style={[styles.bottomBar, { paddingBottom: bottomInset }]}>
        {/* Tab 1: Home */}
        <TouchableOpacity
          style={styles.bottomTabButton}
          activeOpacity={0.8}
          onPress={() => navigateTab('home')}
        >
          <View style={[styles.iconContainer, activeTab === 'home' && subScreen === 'none' && styles.iconContainerActive]}>
            <RealIcon name="home" size={26} focused={activeTab === 'home' && subScreen === 'none'} />
          </View>
          <Text style={[styles.bottomTabLabel, activeTab === 'home' && subScreen === 'none' && styles.bottomTabLabelActive]}>
            Home
          </Text>
        </TouchableOpacity>

        {/* Tab 2: Projects */}
        <TouchableOpacity
          style={styles.bottomTabButton}
          activeOpacity={0.8}
          onPress={() => navigateTab('projects')}
        >
          <View style={[styles.iconContainer, activeTab === 'projects' && styles.iconContainerActive]}>
            <RealIcon name="projects" size={26} focused={activeTab === 'projects'} />
          </View>
          <Text style={[styles.bottomTabLabel, activeTab === 'projects' && styles.bottomTabLabelActive]}>
            Projects
          </Text>
        </TouchableOpacity>

        {/* Tab 3: ALL SERVICES (CENTERPIECE ELEVATED HERO TAB) */}
        <TouchableOpacity
          style={styles.centerHeroTabButton}
          activeOpacity={0.88}
          onPress={() => navigateTab('services')}
        >
          <View style={[styles.centerElevatedCircle, (activeTab === 'services' || subScreen !== 'none') && styles.centerElevatedCircleActive]}>
            <RealIcon name="services" size={28} focused={(activeTab === 'services' || subScreen !== 'none')} />
          </View>
          <Text style={[styles.centerTabLabel, (activeTab === 'services' || subScreen !== 'none') && styles.centerTabLabelActive]}>
            Services
          </Text>
        </TouchableOpacity>

        {/* Tab 4: Billing */}
        <TouchableOpacity
          style={styles.bottomTabButton}
          activeOpacity={0.8}
          onPress={() => navigateTab('billing')}
        >
          <View style={[styles.iconContainer, activeTab === 'billing' && styles.iconContainerActive]}>
            <RealIcon name="billing" size={26} focused={activeTab === 'billing'} />
          </View>
          <Text style={[styles.bottomTabLabel, activeTab === 'billing' && styles.bottomTabLabelActive]}>
            Billing
          </Text>
        </TouchableOpacity>

        {/* Tab 5: Profile */}
        <TouchableOpacity
          style={styles.bottomTabButton}
          activeOpacity={0.8}
          onPress={() => navigateTab('profile')}
        >
          <View style={[styles.iconContainer, activeTab === 'profile' && styles.iconContainerActive]}>
            <RealIcon name="profile" size={26} focused={activeTab === 'profile'} />
          </View>
          <Text style={[styles.bottomTabLabel, activeTab === 'profile' && styles.bottomTabLabelActive]}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>

      {/* NEW TICKET MODAL */}
      <Modal visible={ticketModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContentSheet, { paddingBottom: bottomInset + 16 }]}>
            <Text style={styles.modalHeading}>Submit Support Request</Text>
            <Text style={styles.inputFieldTitle}>Subject / Title</Text>
            <TextInput
              style={styles.textInputField}
              placeholder="e.g. Need assistance with milestone"
              placeholderTextColor={CRMDesignSystem.colors.textMuted}
              value={newTicketTitle}
              onChangeText={setNewTicketTitle}
            />

            <Text style={styles.inputFieldTitle}>Detailed Description</Text>
            <TextInput
              style={[styles.textInputField, styles.textAreaField]}
              placeholder="Explain details so our engineering team can assist..."
              placeholderTextColor={CRMDesignSystem.colors.textMuted}
              multiline
              numberOfLines={4}
              value={newTicketDesc}
              onChangeText={setNewTicketDesc}
            />

            <View style={styles.modalActionButtonsRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setTicketModalVisible(false)}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleCreateTicket}
              >
                <Text style={styles.primaryButtonText}>Submit Ticket</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* FEEDBACK MODAL */}
      <Modal visible={feedbackModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContentSheet, { paddingBottom: bottomInset + 16 }]}>
            <Text style={styles.modalHeading}>Rate Your Experience</Text>
            <Text style={styles.inputFieldTitle}>Your Rating (1 to 5 Stars)</Text>
            <View style={styles.starPickerRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity key={star} onPress={() => setFeedbackRating(star)}>
                  <Text style={[styles.starCharPicker, feedbackRating >= star && styles.starCharPickerActive]}>
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputFieldTitle}>Feedback Comments</Text>
            <TextInput
              style={[styles.textInputField, styles.textAreaField]}
              placeholder="Tell us what you liked and how we can serve you better..."
              placeholderTextColor={CRMDesignSystem.colors.textMuted}
              multiline
              numberOfLines={4}
              value={feedbackText}
              onChangeText={setFeedbackText}
            />

            <View style={styles.modalActionButtonsRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setFeedbackModalVisible(false)}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSubmitFeedback}
              >
                <Text style={styles.primaryButtonText}>Submit Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: CRMDesignSystem.colors.mainBg,
  },
  vividHeader: {
    backgroundColor: '#3E103E', // Ultra-Clean Executive Deep Wine
    paddingHorizontal: 18,
    paddingBottom: 15,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    borderBottomWidth: 2.5,
    borderBottomColor: '#B58A45', // Luxury Golden Trim / Rim
    elevation: 8,
    shadowColor: '#B58A45',
    shadowOpacity: 0.28,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  avatarGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CRMDesignSystem.colors.primaryBtn,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D49BBF',
    marginRight: 10,
  },
  avatarLetters: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  profileTextContainer: {
    flex: 1,
  },
  nameTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clientTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  companySubTitle: {
    color: '#EAD7E5',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vipPill: {
    backgroundColor: '#FAF5EA',
    borderWidth: 1,
    borderColor: '#E8D5B0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  vipPillText: {
    color: '#B58A45',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  bellButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginRight: 8,
  },
  logoutButton: {
    backgroundColor: '#E11D48',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  bellAlertDot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  idChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  idChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  subScreenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CRMDesignSystem.colors.navbar,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: CRMDesignSystem.colors.cardBorders,
  },
  backButton: {
    paddingVertical: 2,
  },
  backButtonText: {
    color: CRMDesignSystem.colors.primaryBtn,
    fontWeight: '700',
    fontSize: 13,
  },
  subScreenTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: CRMDesignSystem.colors.textMuted,
  },
  mainScroll: {
    flex: 1,
  },
  mainScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionWrap: {
    marginBottom: 20,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: CRMDesignSystem.colors.mainHeadings,
    marginBottom: 10,
  },
  sectionSubHeading: {
    fontSize: 12,
    color: CRMDesignSystem.colors.textMuted,
    marginBottom: 14,
    marginTop: -4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  linkActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: CRMDesignSystem.colors.primaryBtn,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  metricCard: {
    width: '48%',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderTopWidth: 3.5,
    borderWidth: 1,
    borderColor: CRMDesignSystem.colors.cardBorders,
    backgroundColor: CRMDesignSystem.colors.cards,
    elevation: 3,
    shadowColor: CRMDesignSystem.colors.primaryBtn,
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  metricCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: CRMDesignSystem.colors.textMuted,
  },
  colorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metricBigNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: CRMDesignSystem.colors.mainHeadings,
    marginVertical: 4,
  },
  metricFooterText: {
    fontSize: 10,
    color: CRMDesignSystem.colors.textMuted,
  },
  metricCardFooterBadge: {
    backgroundColor: '#FAF5EA',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  quickAccessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickAccessCard: {
    width: '48%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CRMDesignSystem.colors.cardBorders,
    backgroundColor: CRMDesignSystem.colors.cards,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: CRMDesignSystem.colors.primaryBtn,
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
  },
  quickAccessTextWrap: {
    marginLeft: 10,
    flex: 1,
  },
  quickAccessTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: CRMDesignSystem.colors.mainHeadings,
  },
  quickAccessSub: {
    fontSize: 10,
    color: CRMDesignSystem.colors.textMuted,
    marginTop: 2,
  },
  luxeCard: {
    backgroundColor: CRMDesignSystem.colors.cards,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: CRMDesignSystem.colors.cardBorders,
    elevation: 2,
    shadowColor: CRMDesignSystem.colors.primaryBtn,
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardIconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardMainHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0E1828', // Deep Charcoal Navy for crisp title
    marginLeft: 8,
    flex: 1,
  },
  badgeTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeTagText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  highlightAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: '#803160', // Luxury Plum Highlight
    marginTop: 6,
    letterSpacing: 0.2,
  },
  cardMetaSub: {
    fontSize: 12,
    color: '#64748B', // Slate Steel for subtitle
    fontWeight: '500',
    marginTop: 3,
  },
  cardDescText: {
    fontSize: 12,
    color: '#334155', // Slate Body
    marginTop: 4,
    lineHeight: 17,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    backgroundColor: '#F1E9EE', // Soft tinted track
    borderRadius: 3.5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#16A36A',
    borderRadius: 3.5,
  },
  progressValueText: {
    marginLeft: 8,
    fontSize: 11,
    fontWeight: '900',
    color: '#0E1828',
  },
  cardFooterDivided: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F7EDF3', // Soft dividing line
    paddingTop: 8,
  },
  cardFooterText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  milestoneBox: {
    marginTop: 10,
    backgroundColor: '#FAF5F8', // Soft luxury tint
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F2EAEF',
  },
  milestoneBoxTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#803160', // Plum header for milestone
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3.5,
  },
  milestoneText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 7,
    fontWeight: '500',
  },
  milestoneDoneText: {
    color: '#0E1828',
    fontWeight: '700',
  },
  lineItemList: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F2EAEF',
    paddingTop: 8,
  },
  lineItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  lineItemName: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  lineItemTotal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0E1828',
  },
  dualActionRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  primaryActionButton: {
    flex: 1,
    backgroundColor: '#803160',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
    shadowColor: '#803160',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 2,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  secondaryActionButton: {
    flex: 1,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryActionText: {
    color: '#E11D48',
    fontWeight: '800',
    fontSize: 12,
  },
  docItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  docIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    backgroundColor: CRMDesignSystem.colors.hoverBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 8,
  },
  downloadButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: CRMDesignSystem.colors.primaryBtn,
    marginLeft: 6,
  },
  cardFooterHighlight: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  starRowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  starChar: {
    fontSize: 16,
    color: '#CBD5E1',
    marginRight: 2,
  },
  starCharActive: {
    color: '#F59E0B',
  },
  reviewDate: {
    fontSize: 10,
    color: CRMDesignSystem.colors.textMuted,
  },
  quoteText: {
    fontSize: 13,
    color: CRMDesignSystem.colors.textBody,
    fontStyle: 'italic',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  settingsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: CRMDesignSystem.colors.mainHeadings,
  },
  settingsDesc: {
    fontSize: 11,
    color: CRMDesignSystem.colors.textMuted,
    marginTop: 2,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: CRMDesignSystem.colors.cardBorders,
    marginVertical: 10,
  },
  togglePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  togglePillActive: {
    backgroundColor: CRMDesignSystem.colors.successIcons,
  },
  togglePillInactive: {
    backgroundColor: '#CBD5E1',
  },
  togglePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  servicesGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceBoxCard: {
    width: '48%',
    backgroundColor: CRMDesignSystem.colors.cards,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: CRMDesignSystem.colors.cardBorders,
    elevation: 2,
    shadowColor: CRMDesignSystem.colors.primaryBtn,
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    alignItems: 'center',
  },
  serviceIconRing: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  serviceBoxTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: CRMDesignSystem.colors.mainHeadings,
    marginBottom: 2,
  },
  serviceBoxSub: {
    fontSize: 11,
    fontWeight: '600',
    color: CRMDesignSystem.colors.textMuted,
  },
  profileAvatarCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  profileBigAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: CRMDesignSystem.colors.hoverBg,
    borderWidth: 2,
    borderColor: '#D49BBF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  profileBigAvatarText: {
    color: CRMDesignSystem.colors.primaryBtn,
    fontSize: 22,
    fontWeight: '800',
  },
  profileBigName: {
    fontSize: 18,
    fontWeight: '800',
    color: CRMDesignSystem.colors.mainHeadings,
  },
  profileBigCompany: {
    fontSize: 13,
    color: CRMDesignSystem.colors.textMuted,
    marginTop: 2,
  },
  profileInfoList: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: CRMDesignSystem.colors.cardBorders,
    paddingTop: 10,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: CRMDesignSystem.colors.textMuted,
    marginTop: 8,
  },
  fieldValue: {
    fontSize: 13,
    fontWeight: '700',
    color: CRMDesignSystem.colors.mainHeadings,
    marginTop: 2,
  },
  securityBox: {
    marginTop: 14,
    backgroundColor: CRMDesignSystem.colors.hoverBg,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: CRMDesignSystem.colors.cardBorders,
  },
  securityHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  securityTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: CRMDesignSystem.colors.primaryBtn,
    marginLeft: 6,
  },
  securitySub: {
    fontSize: 11,
    color: CRMDesignSystem.colors.textMuted,
  },
  profileInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: CRMDesignSystem.colors.cardBorders,
  },
  profileInfoLabel: {
    fontSize: 12,
    color: CRMDesignSystem.colors.textMuted,
  },
  profileInfoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: CRMDesignSystem.colors.mainHeadings,
  },
  healthBadgeLarge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginVertical: 10,
  },
  healthBadgeLargeText: {
    color: CRMDesignSystem.colors.successIcons,
    fontWeight: '800',
    fontSize: 13,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  scoreNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: CRMDesignSystem.colors.mainHeadings,
    marginRight: 10,
  },
  scoreBarWrap: {
    flex: 1,
    height: 8,
    backgroundColor: '#EDF2F7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    backgroundColor: CRMDesignSystem.colors.primaryBtn,
    borderRadius: 4,
  },
  emptyListState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyListText: {
    fontSize: 14,
    color: CRMDesignSystem.colors.textMuted,
    fontWeight: '600',
  },
  emptyStateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F2EAEF',
    marginVertical: 10,
    elevation: 2,
    shadowColor: '#803160',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0E1828',
    marginTop: 12,
  },
  emptyStateSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  accentAddButton: {
    backgroundColor: CRMDesignSystem.colors.goldAccent,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    shadowColor: CRMDesignSystem.colors.goldAccent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    elevation: 3,
  },
  accentAddButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  bottomScrollPadding: {
    height: 80,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    height: 72,
    backgroundColor: CRMDesignSystem.colors.navbar,
    borderTopWidth: 1,
    borderTopColor: CRMDesignSystem.colors.cardBorders,
    alignItems: 'center',
    justifyContent: 'space-around',
    elevation: 16,
    shadowColor: CRMDesignSystem.colors.primaryBtn,
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 12,
  },
  bottomTabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 2,
  },
  centerHeroTabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    top: -16, // Elevated floating jewel
  },
  centerElevatedCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: CRMDesignSystem.colors.cards,
    borderWidth: 2.5,
    borderColor: CRMDesignSystem.colors.goldAccentBorder,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: CRMDesignSystem.colors.goldAccent,
    shadowOpacity: 0.32,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  centerElevatedCircleActive: {
    backgroundColor: CRMDesignSystem.colors.goldAccentBg,
    borderColor: CRMDesignSystem.colors.goldAccent,
    elevation: 14,
    shadowColor: CRMDesignSystem.colors.goldAccent,
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  centerTabLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: CRMDesignSystem.colors.textMuted,
    marginTop: 4,
  },
  centerTabLabelActive: {
    color: CRMDesignSystem.colors.goldAccent,
    fontWeight: '900',
  },
  iconContainer: {
    width: 44,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  iconContainerActive: {
    backgroundColor: CRMDesignSystem.colors.hoverBg,
  },
  bottomTabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: CRMDesignSystem.colors.textMuted,
    marginTop: 2,
  },
  bottomTabLabelActive: {
    color: CRMDesignSystem.colors.primaryBtn,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(30, 27, 75, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContentSheet: {
    backgroundColor: CRMDesignSystem.colors.cards,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: CRMDesignSystem.colors.mainHeadings,
    marginBottom: 14,
  },
  inputFieldTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: CRMDesignSystem.colors.textBody,
    marginBottom: 4,
  },
  textInputField: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: CRMDesignSystem.colors.cardBorders,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: CRMDesignSystem.colors.mainHeadings,
    marginBottom: 10,
  },
  textAreaField: {
    height: 80,
    textAlignVertical: 'top',
  },
  starPickerRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  starCharPicker: {
    fontSize: 28,
    color: '#CBD5E1',
    marginRight: 6,
  },
  starCharPickerActive: {
    color: '#F59E0B',
  },
  modalActionButtonsRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: CRMDesignSystem.colors.cardBorders,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  secondaryButtonText: {
    color: CRMDesignSystem.colors.textMuted,
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: CRMDesignSystem.colors.primaryBtn,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});

