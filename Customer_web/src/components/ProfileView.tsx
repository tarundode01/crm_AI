import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';

export interface ProfileUpdatePayload {
  name?: string;
  companyName?: string;
  customerType?: string;
  designation?: string;
  email?: string;
  alternateEmail?: string;
  mobile?: string;
  alternateMobile?: string;
  websiteUrl?: string;
  industryType?: string;
  businessCategory?: string;
  companySize?: string;
  description?: string;
  gstNumber?: string;
  panNumber?: string;
  companyRegistrationNumber?: string;
  addresses?: Array<{
    type: string;
    country?: string;
    state: string;
    city: string;
    area?: string;
    completeAddress: string;
    pincode: string;
    isDefault?: boolean;
  }>;
  decisionMakerInfo?: {
    name?: string;
    designation?: string;
    email?: string;
    mobile?: string;
  };
  authorizedContacts?: Array<{
    name: string;
    role: string;
    email: string;
    mobile: string;
    isPrimary?: boolean;
  }>;
  communicationPreferences?: {
    preferredChannel: string;
    preferredContactTime: string;
    preferredLanguage: string;
    whatsappConsent: boolean;
    emailConsent: boolean;
    smsConsent: boolean;
  };
}

interface ProfileViewProps {
  customer: any;
  onUpdateProfile?: (payload: ProfileUpdatePayload) => Promise<boolean> | void;
}

type ProfileSectionTab = 'identity' | 'kyc' | 'addresses' | 'stakeholders';

const INDUSTRIES = [
  'Information Technology (IT / SaaS)',
  'E-Commerce & Retail',
  'Financial Services & Fintech',
  'Healthcare & Pharma',
  'Manufacturing & Industrial',
  'Logistics & Supply Chain',
  'Real Estate & Infrastructure',
  'Education & EdTech',
  'Media & Consulting',
];

export const ProfileView: React.FC<ProfileViewProps> = ({ customer, onUpdateProfile }) => {
  const [activeSection, setActiveSection] = useState<ProfileSectionTab>('identity');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Identity & KYC Draft State (populated on edit click)
  const [name, setName] = useState(customer?.name || '');
  const [companyName, setCompanyName] = useState(
    customer?.companyName && customer.companyName !== 'Na' ? customer.companyName : ''
  );
  const [designation, setDesignation] = useState(customer?.designation || 'Managing Director');
  const [customerType, setCustomerType] = useState(customer?.customerType || 'Business');
  const [industryType, setIndustryType] = useState(customer?.industryType || INDUSTRIES[0]);
  const [companySize, setCompanySize] = useState(customer?.companySize || '11-50');
  const [websiteUrl, setWebsiteUrl] = useState(customer?.websiteUrl || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [alternateEmail, setAlternateEmail] = useState(customer?.alternateEmail || '');
  const [mobile, setMobile] = useState(customer?.mobile || '');
  const [alternateMobile, setAlternateMobile] = useState(customer?.alternateMobile || '');
  const [description, setDescription] = useState(customer?.description || '');
  const [gstNumber, setGstNumber] = useState(customer?.gstNumber || '');
  const [panNumber, setPanNumber] = useState(customer?.panNumber || '');
  const [cinNumber, setCinNumber] = useState(customer?.companyRegistrationNumber || '');

  // Decision Maker & Communication Preferences Draft
  const [dmName, setDmName] = useState(customer?.decisionMakerInfo?.name || customer?.name || '');
  const [dmRole, setDmRole] = useState(customer?.decisionMakerInfo?.designation || 'Authorized Signatory');
  const [dmEmail, setDmEmail] = useState(customer?.decisionMakerInfo?.email || customer?.email || '');
  const [dmMobile, setDmMobile] = useState(customer?.decisionMakerInfo?.mobile || customer?.mobile || '');

  const [prefChannel, setPrefChannel] = useState(
    customer?.communicationPreferences?.preferredChannel || 'WhatsApp'
  );
  const [prefTime, setPrefTime] = useState(
    customer?.communicationPreferences?.preferredContactTime || '10:00 AM - 06:00 PM'
  );
  const [prefLang, setPrefLang] = useState(
    customer?.communicationPreferences?.preferredLanguage || 'English / Hindi'
  );
  const [waConsent, setWaConsent] = useState(
    customer?.communicationPreferences?.whatsappConsent ?? true
  );
  const [emailConsent, setEmailConsent] = useState(
    customer?.communicationPreferences?.emailConsent ?? true
  );
  const [smsConsent, setSmsConsent] = useState(
    customer?.communicationPreferences?.smsConsent ?? true
  );

  // Add Address Modal
  const [addAddrOpen, setAddAddrOpen] = useState(false);
  const [addrType, setAddrType] = useState('Billing');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  // Add Authorized Contact Modal
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [ctName, setCtName] = useState('');
  const [ctRole, setCtRole] = useState('Finance / Accounts');
  const [ctEmail, setCtEmail] = useState('');
  const [ctMobile, setCtMobile] = useState('');

  const syncDraftFromCustomer = () => {
    setName(customer?.name || '');
    setCompanyName(customer?.companyName && customer.companyName !== 'Na' ? customer.companyName : '');
    setDesignation(customer?.designation || 'Managing Director');
    setCustomerType(customer?.customerType || 'Business');
    setIndustryType(customer?.industryType || INDUSTRIES[0]);
    setCompanySize(customer?.companySize || '11-50');
    setWebsiteUrl(customer?.websiteUrl || '');
    setEmail(customer?.email || '');
    setAlternateEmail(customer?.alternateEmail || '');
    setMobile(customer?.mobile || '');
    setAlternateMobile(customer?.alternateMobile || '');
    setDescription(customer?.description || '');
    setGstNumber(customer?.gstNumber || '');
    setPanNumber(customer?.panNumber || '');
    setCinNumber(customer?.companyRegistrationNumber || '');
    setDmName(customer?.decisionMakerInfo?.name || customer?.name || '');
    setDmRole(customer?.decisionMakerInfo?.designation || 'Authorized Signatory');
    setDmEmail(customer?.decisionMakerInfo?.email || customer?.email || '');
    setDmMobile(customer?.decisionMakerInfo?.mobile || customer?.mobile || '');
    setPrefChannel(customer?.communicationPreferences?.preferredChannel || 'WhatsApp');
    setPrefTime(customer?.communicationPreferences?.preferredContactTime || '10:00 AM - 06:00 PM');
    setPrefLang(customer?.communicationPreferences?.preferredLanguage || 'English / Hindi');
    setWaConsent(customer?.communicationPreferences?.whatsappConsent ?? true);
    setEmailConsent(customer?.communicationPreferences?.emailConsent ?? true);
    setSmsConsent(customer?.communicationPreferences?.smsConsent ?? true);
  };

  const handleEnterEdit = (tab?: ProfileSectionTab) => {
    syncDraftFromCustomer();
    if (tab) setActiveSection(tab);
    setIsEditing(true);
    setSaveBanner(null);
  };

  const completeness = useMemo(() => {
    const checks = [
      Boolean(customer?.name),
      Boolean(customer?.companyName && customer.companyName !== 'Na'),
      Boolean(customer?.gstNumber),
      Boolean(customer?.panNumber),
      Boolean(customer?.websiteUrl),
      Boolean(customer?.industryType),
      Boolean(customer?.addresses && customer.addresses.length > 0 && customer.addresses[0]?.completeAddress),
      Boolean(customer?.decisionMakerInfo?.name),
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [customer]);

  const addressesList = useMemo(
    () => (Array.isArray(customer?.addresses) ? customer.addresses : []),
    [customer]
  );

  const contactsList = useMemo(
    () => (Array.isArray(customer?.authorizedContacts) ? customer.authorizedContacts : []),
    [customer]
  );

  const displayCompany =
    customer?.companyName && customer.companyName !== 'Na'
      ? customer.companyName
      : 'Complete Your Company Name';

  const userInitials = (
    customer?.companyName && customer.companyName !== 'Na'
      ? customer.companyName
      : customer?.name || 'CU'
  )
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    setSaving(true);
    setSaveBanner(null);
    try {
      await onUpdateProfile({
        name: name.trim(),
        companyName: companyName.trim() || name.trim(),
        customerType,
        designation: designation.trim(),
        industryType,
        companySize,
        websiteUrl: websiteUrl.trim(),
        email: email.trim(),
        alternateEmail: alternateEmail.trim(),
        mobile: mobile.trim(),
        alternateMobile: alternateMobile.trim(),
        description: description.trim(),
        gstNumber: gstNumber.trim().toUpperCase(),
        panNumber: panNumber.trim().toUpperCase(),
        companyRegistrationNumber: cinNumber.trim().toUpperCase(),
        decisionMakerInfo: {
          name: dmName.trim(),
          designation: dmRole.trim(),
          email: dmEmail.trim(),
          mobile: dmMobile.trim(),
        },
        communicationPreferences: {
          preferredChannel: prefChannel,
          preferredContactTime: prefTime,
          preferredLanguage: prefLang,
          whatsappConsent: waConsent,
          emailConsent,
          smsConsent,
        },
      });
      setIsEditing(false);
      setSaveBanner('Organization Profile, KYC & Preferences saved to CRM Database!');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile || !addrLine.trim() || !addrCity.trim()) return;
    setSaving(true);
    try {
      const updated = [
        ...addressesList,
        {
          type: addrType,
          country: 'India',
          city: addrCity.trim(),
          state: addrState.trim() || 'Madhya Pradesh',
          completeAddress: addrLine.trim(),
          pincode: addrPin.trim() || '452001',
          isDefault: addressesList.length === 0,
        },
      ];
      await onUpdateProfile({ addresses: updated });
      setAddAddrOpen(false);
      setAddrLine('');
      setAddrCity('');
      setAddrState('');
      setAddrPin('');
      setSaveBanner('New address added & synced with MongoDB!');
    } finally {
      setSaving(false);
    }
  };

  const handleSetPrimaryAddress = async (idx: number) => {
    if (!onUpdateProfile) return;
    const updated = addressesList.map((a: any, i: number) => ({
      ...a,
      isDefault: i === idx,
    }));
    await onUpdateProfile({ addresses: updated });
    setSaveBanner('Default billing address updated.');
  };

  const handleRemoveAddress = async (idx: number) => {
    if (!onUpdateProfile || addressesList.length <= 1) return;
    const updated = addressesList.filter((_: any, i: number) => i !== idx);
    await onUpdateProfile({ addresses: updated });
    setSaveBanner('Address removed from company directory.');
  };

  const handleAddContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile || !ctName.trim() || !ctEmail.trim()) return;
    setSaving(true);
    try {
      const updated = [
        ...contactsList,
        {
          name: ctName.trim(),
          role: ctRole.trim(),
          email: ctEmail.trim(),
          mobile: ctMobile.trim(),
          isPrimary: contactsList.length === 0,
        },
      ];
      await onUpdateProfile({ authorizedContacts: updated });
      setAddContactOpen(false);
      setCtName('');
      setCtEmail('');
      setCtMobile('');
      setSaveBanner('Authorized stakeholder saved to CRM Database!');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveContact = async (idx: number) => {
    if (!onUpdateProfile) return;
    const updated = contactsList.filter((_: any, i: number) => i !== idx);
    await onUpdateProfile({ authorizedContacts: updated });
    setSaveBanner('Stakeholder removed.');
  };

  const kycBadge =
    customer?.gstNumber && customer?.panNumber
      ? { label: 'KYC & Tax Verified', bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' }
      : { label: 'KYC Action Pending', bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Executive Organization Hero Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #3E103E 0%, #5F1D53 55%, #803160 100%)',
          borderRadius: '22px',
          padding: '26px',
          color: '#FFFFFF',
          boxShadow: '0 14px 34px rgba(62, 16, 62, 0.24)',
          border: '1px solid rgba(226, 190, 118, 0.3)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #E2BE76 0%, #B58A45 100%)',
              color: '#2B092B',
              fontSize: '26px',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 18px rgba(0,0,0,0.2)',
            }}
          >
            {userInitials}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 900, letterSpacing: '-0.3px' }}>
                {displayCompany}
              </h2>
              <span
                style={{
                  backgroundColor: 'rgba(226, 190, 118, 0.2)',
                  border: '1px solid rgba(226, 190, 118, 0.55)',
                  color: '#FDE68A',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}
              >
                {customer?.status || 'Active'} Enterprise Client
              </span>
              <span
                style={{
                  backgroundColor: kycBadge.bg,
                  color: kycBadge.color,
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}
              >
                {kycBadge.label}
              </span>
            </div>

            <div style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.88)', marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <span>
                Primary Contact: <strong>{customer?.name}</strong>
                {customer?.designation ? ` (${customer.designation})` : ''}
              </span>
              <span>
                Client ID: <strong>{customer?.customerId}</strong>
              </span>
              <span>
                Engagement Score: <strong style={{ color: '#FDE68A' }}>{customer?.engagementScore || 95}/100</strong>
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px', minWidth: '220px' }}>
          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 800, marginBottom: '5px' }}>
              <span style={{ color: 'rgba(255,255,255,0.82)' }}>KYC & Account Completeness</span>
              <span style={{ color: '#FDE68A' }}>{completeness}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: '999px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${completeness}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #E2BE76 0%, #34D399 100%)',
                  borderRadius: '999px',
                }}
              />
            </div>
          </div>

          {onUpdateProfile && !isEditing && (
            <button
              type="button"
              onClick={() => handleEnterEdit()}
              style={{
                background: 'linear-gradient(135deg, #E2BE76 0%, #B58A45 100%)',
                color: '#2B092B',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: '0 6px 16px rgba(0,0,0,0.22)',
              }}
            >
              <Edit3 size={15} /> Edit Company Profile & KYC
            </button>
          )}
        </div>
      </div>

      {/* Live Save Success Notification */}
      {saveBanner && (
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            borderRadius: '14px',
            padding: '12px 18px',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} /> {saveBanner}
          </span>
          <button
            type="button"
            onClick={() => setSaveBanner(null)}
            style={{ background: 'none', border: 'none', color: '#065F46', fontWeight: 900, cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Section Tabs */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '10px 14px',
          border: '1px solid #EFE4EA',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        {[
          { key: 'identity', label: 'Organization & Contact Identity', icon: <Building2 size={14} /> },
          { key: 'kyc', label: 'Tax, Statutory & KYC Compliance', icon: <ShieldCheck size={14} /> },
          { key: 'addresses', label: `Addresses (${addressesList.length})`, icon: <MapPin size={14} /> },
          { key: 'stakeholders', label: 'Stakeholders & Comms Preferences', icon: <Users size={14} /> },
        ].map((tab) => {
          const active = activeSection === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSection(tab.key as ProfileSectionTab)}
              style={{
                padding: '9px 15px',
                borderRadius: '11px',
                border: active ? 'none' : '1px solid #E5D7E0',
                backgroundColor: active ? '#803160' : '#FAF7F9',
                color: active ? '#FFFFFF' : '#475569',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. Main Editable Form Container OR Read View */}
      <form onSubmit={handleSaveProfile}>
        {/* SECTION A: Organization Identity */}
        {activeSection === 'identity' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              padding: '24px',
              border: '1px solid #EFE4EA',
              boxShadow: '0 6px 20px rgba(128,49,96,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1E6ED', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0E1828' }}>
                  Organization & Primary Contact Details
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748B' }}>
                  Updates sync directly to MongoDB Customer Master & Portal Header
                </p>
              </div>
              {!isEditing && onUpdateProfile && (
                <button
                  type="button"
                  onClick={() => handleEnterEdit('identity')}
                  style={{ backgroundColor: '#FAF3F7', color: '#803160', border: '1px solid #DFC9D6', padding: '7px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Edit Section
                </button>
              )}
            </div>

            {isEditing ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Company / Organization Name *</label>
                  <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. Acme Tech Solutions Pvt Ltd" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Primary Contact Full Name *</label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Designation / Title</label>
                  <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Account Classification</label>
                  <select value={customerType} onChange={(e) => setCustomerType(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                    <option value="Business">Business / Enterprise (B2B)</option>
                    <option value="Individual">Individual / Proprietor</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Industry Vertical</label>
                  <select value={industryType} onChange={(e) => setIndustryType(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Company Team Size</label>
                  <select value={companySize} onChange={(e) => setCompanySize(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                    {['1-10', '11-50', '51-200', '201-500', '500+'].map((sz) => (
                      <option key={sz} value={sz}>{sz} Employees</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Work Email *</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Billing / Accounts Email</label>
                  <input type="email" value={alternateEmail} onChange={(e) => setAlternateEmail(e.target.value)} placeholder="accounts@company.com" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Primary Mobile *</label>
                  <input type="text" required value={mobile} onChange={(e) => setMobile(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Alternate Phone</label>
                  <input type="text" value={alternateMobile} onChange={(e) => setAlternateMobile(e.target.value)} placeholder="+91 ..." style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Official Website URL</label>
                  <input type="text" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://www.yourcompany.com" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Organization Overview & Business Scope</label>
                  <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief summary of company operations, SaaS needs, and escalation hierarchy..." style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
                <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Organization Name</div>
                  <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{displayCompany}</div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Primary Contact & Role</div>
                  <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>
                    {customer?.name} {customer?.designation ? `• ${customer.designation}` : ''}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Industry & Size</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0E1828', marginTop: '4px' }}>
                    {customer?.industryType || 'Enterprise SaaS / IT'} ({customer?.companySize || '11-50'})
                  </div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Work Email</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0E1828', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={13} color="#803160" /> {customer?.email}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Primary Mobile</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0E1828', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} color="#803160" /> {customer?.mobile}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Website</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#2563EB', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Globe size={13} /> {customer?.websiteUrl || 'Not configured'}
                  </div>
                </div>
              </div>
            )}

            {!isEditing && customer?.description && (
              <div style={{ backgroundColor: '#FAF8FA', padding: '12px 16px', borderRadius: '12px', fontSize: '13px', color: '#334155', border: '1px solid #EFE4EA' }}>
                <strong>Company Overview:</strong> {customer.description}
              </div>
            )}
          </div>
        )}

        {/* SECTION B: Tax, Statutory & KYC */}
        {activeSection === 'kyc' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              padding: '24px',
              border: '1px solid #EFE4EA',
              boxShadow: '0 6px 20px rgba(128,49,96,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1E6ED', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0E1828' }}>
                  Tax Registration, GSTIN & Enterprise KYC
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748B' }}>
                  Statutory identifiers printed automatically on Proforma Invoices, Commercial Quotes & Agreements
                </p>
              </div>
              {!isEditing && onUpdateProfile && (
                <button
                  type="button"
                  onClick={() => handleEnterEdit('kyc')}
                  style={{ backgroundColor: '#FAF3F7', color: '#803160', border: '1px solid #DFC9D6', padding: '7px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Update KYC / Tax IDs
                </button>
              )}
            </div>

            {isEditing ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>GSTIN / Tax Registration Number</label>
                  <input type="text" value={gstNumber} onChange={(e) => setGstNumber(e.target.value.toUpperCase())} placeholder="15-Digit GSTIN (e.g. 23AAAAA0000A1Z5)" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box', textTransform: 'uppercase' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Corporate PAN Number</label>
                  <input type="text" value={panNumber} onChange={(e) => setPanNumber(e.target.value.toUpperCase())} placeholder="10-Digit PAN (e.g. ABCDE1234F)" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box', textTransform: 'uppercase' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>CIN / LLP / MSME Udyam Number</label>
                  <input type="text" value={cinNumber} onChange={(e) => setCinNumber(e.target.value.toUpperCase())} placeholder="Registration Number" style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box', textTransform: 'uppercase' }} />
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
                <div style={{ backgroundColor: '#FAF8FA', padding: '14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>GSTIN / Tax ID</div>
                  <div style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{customer?.gstNumber || 'Not Provided'}</div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>PAN Card ID</div>
                  <div style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{customer?.panNumber || 'Pending PAN Entry'}</div>
                </div>
                <div style={{ backgroundColor: '#FAF8FA', padding: '14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>CIN / MSME Registration</div>
                  <div style={{ fontSize: '15px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>{customer?.companyRegistrationNumber || 'Optional'}</div>
                </div>
              </div>
            )}

            <div
              style={{
                backgroundColor: '#F5EFF3',
                border: '1px solid #EADCE4',
                borderRadius: '12px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <ShieldCheck size={22} color="#803160" />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#803160' }}>
                  Multi-Tenant Isolation & ISO-27001 Protection
                </div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  All GST/PAN identifiers and organization records are tenant-isolated and synced over TLS with MongoDB Atlas.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION C: Multi-Address Management */}
        {activeSection === 'addresses' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              padding: '24px',
              border: '1px solid #EFE4EA',
              boxShadow: '0 6px 20px rgba(128,49,96,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1E6ED', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0E1828' }}>
                  Registered Billing, Head Office & Branch Addresses
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748B' }}>
                  Used for GST Place of Supply, tax invoicing, and courier/contract dispatch
                </p>
              </div>
              {onUpdateProfile && (
                <button
                  type="button"
                  onClick={() => setAddAddrOpen(true)}
                  style={{ backgroundColor: '#803160', color: '#FFFFFF', border: 'none', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={14} /> Add Office / Billing Address
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              {addressesList.map((addr: any, idx: number) => (
                <div
                  key={`addr_${idx}`}
                  style={{
                    backgroundColor: '#FAF8FA',
                    border: addr.isDefault || idx === 0 ? '1.5px solid #803160' : '1px solid #EFE4EA',
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ backgroundColor: '#3E103E', color: '#FDE68A', fontSize: '11px', fontWeight: 900, padding: '3px 9px', borderRadius: '8px' }}>
                        {addr.type || 'Billing'}
                      </span>
                      {(addr.isDefault || idx === 0) && (
                        <span style={{ backgroundColor: '#ECFDF5', color: '#059669', fontSize: '10.5px', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                          Primary Default
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0E1828', lineHeight: 1.5 }}>
                      {addr.completeAddress}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                      {addr.city}, {addr.state} — <strong>{addr.pincode}</strong>
                    </div>
                  </div>

                  {onUpdateProfile && (
                    <div style={{ display: 'flex', gap: '8px', paddingTop: '8px', borderTop: '1px solid #EFE4EA' }}>
                      {!(addr.isDefault || (idx === 0 && !addressesList.some((x: any) => x.isDefault))) && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryAddress(idx)}
                          style={{ backgroundColor: '#FFFFFF', color: '#803160', border: '1px solid #DFC9D6', padding: '5px 10px', borderRadius: '7px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Set Default
                        </button>
                      )}
                      {addressesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveAddress(idx)}
                          style={{ backgroundColor: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3', padding: '5px 9px', borderRadius: '7px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION D: Stakeholders & Communication Preferences */}
        {activeSection === 'stakeholders' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              padding: '24px',
              border: '1px solid #EFE4EA',
              boxShadow: '0 6px 20px rgba(128,49,96,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* Primary Decision Maker */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0E1828' }}>
                    Authorized Decision Maker & Escalation Contact
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748B' }}>
                    Designated signatory for Quotations, MSAs, and Milestone UAT Approvals
                  </p>
                </div>
                {!isEditing && onUpdateProfile && (
                  <button
                    type="button"
                    onClick={() => handleEnterEdit('stakeholders')}
                    style={{ backgroundColor: '#FAF3F7', color: '#803160', border: '1px solid #DFC9D6', padding: '7px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Edit Preferences & Signatory
                  </button>
                )}
              </div>

              {isEditing ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Signatory Name</label>
                    <input type="text" value={dmName} onChange={(e) => setDmName(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Designation</label>
                    <input type="text" value={dmRole} onChange={(e) => setDmRole(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Signatory Email</label>
                    <input type="email" value={dmEmail} onChange={(e) => setDmEmail(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Signatory Mobile</label>
                    <input type="text" value={dmMobile} onChange={(e) => setDmMobile(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Preferred Alert Channel</label>
                    <select value={prefChannel} onChange={(e) => setPrefChannel(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                      <option value="WhatsApp">WhatsApp Business</option>
                      <option value="Email">Corporate Email</option>
                      <option value="Call">Direct Phone Call</option>
                      <option value="SMS">SMS Alerts</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Preferred Sync Hours</label>
                    <input type="text" value={prefTime} onChange={(e) => setPrefTime(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>Preferred Language</label>
                    <input type="text" value={prefLang} onChange={(e) => setPrefLang(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: '16px', paddingTop: '6px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700 }}>
                      <input type="checkbox" checked={waConsent} onChange={(e) => setWaConsent(e.target.checked)} /> WhatsApp Updates Consent
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700 }}>
                      <input type="checkbox" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} /> Invoice & Sprint Email Consent
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700 }}>
                      <input type="checkbox" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)} /> Critical OTP / SLA SMS Consent
                    </label>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                  <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Decision Maker</div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#0E1828', marginTop: '4px' }}>
                      {customer?.decisionMakerInfo?.name || customer?.name} ({customer?.decisionMakerInfo?.designation || 'Director'})
                    </div>
                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                      {customer?.decisionMakerInfo?.email || customer?.email} • {customer?.decisionMakerInfo?.mobile || customer?.mobile}
                    </div>
                  </div>
                  <div style={{ backgroundColor: '#FAF8FA', padding: '12px 14px', borderRadius: '12px', border: '1px solid #EFE4EA' }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 800, textTransform: 'uppercase' }}>Communication Channel</div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#803160', marginTop: '4px' }}>
                      {customer?.communicationPreferences?.preferredChannel || 'WhatsApp'} ({customer?.communicationPreferences?.preferredLanguage || 'English / Hindi'})
                    </div>
                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                      Window: {customer?.communicationPreferences?.preferredContactTime || '10:00 AM - 06:00 PM'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Additional Team Stakeholders */}
            <div style={{ borderTop: '1px solid #F1E6ED', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, color: '#3E103E' }}>
                  Additional Billing / Technical Stakeholders ({contactsList.length})
                </h4>
                {onUpdateProfile && (
                  <button
                    type="button"
                    onClick={() => setAddContactOpen(true)}
                    style={{ backgroundColor: '#FAF3F7', color: '#803160', border: '1px solid #DFC9D6', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Plus size={13} /> Add Stakeholder
                  </button>
                )}
              </div>

              {contactsList.length === 0 ? (
                <div style={{ fontSize: '12.5px', color: '#64748B', backgroundColor: '#FAF8FA', padding: '14px', borderRadius: '10px', border: '1px dashed #DFC9D6' }}>
                  No secondary finance or engineering stakeholders added yet. Click "+ Add Stakeholder" to authorize team members.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                  {contactsList.map((ct: any, idx: number) => (
                    <div key={`ct_${idx}`} style={{ backgroundColor: '#FAF8FA', border: '1px solid #EFE4EA', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 900, fontSize: '13.5px', color: '#0E1828' }}>{ct.name}</div>
                        <div style={{ fontSize: '11.5px', color: '#803160', fontWeight: 700 }}>{ct.role}</div>
                        <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>{ct.email} • {ct.mobile}</div>
                      </div>
                      {onUpdateProfile && (
                        <button
                          type="button"
                          onClick={() => handleRemoveContact(idx)}
                          style={{ backgroundColor: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Save / Cancel Sticky Bar when Editing */}
        {isEditing && (
          <div
            style={{
              marginTop: '16px',
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              padding: '14px 20px',
              border: '1.5px solid #803160',
              boxShadow: '0 8px 24px rgba(128,49,96,0.12)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 800, color: '#3E103E' }}>
              Unsaved changes ready to sync directly to CRM Atlas Database
            </span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{ backgroundColor: '#F1F5F9', color: '#475569', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  backgroundColor: '#16A36A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  fontWeight: 900,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <Save size={15} /> {saving ? 'Saving to Database...' : 'Save Changes Live'}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* MODAL: Add Address */}
      {addAddrOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.6)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <form onSubmit={handleAddAddressSubmit} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '480px', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #3E103E 0%, #803160 100%)', color: '#FFFFFF', padding: '18px 22px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Add Organization Address</h3>
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Address Type</label>
                <select value={addrType} onChange={(e) => setAddrType(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                  <option value="Billing">Billing</option>
                  <option value="Head Office">Head Office</option>
                  <option value="Shipping">Shipping</option>
                  <option value="Branch">Branch</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>Street / Building Address *</label>
                <textarea rows={2} required value={addrLine} onChange={(e) => setAddrLine(e.target.value)} placeholder="Plot, Tower, Road..." style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <input type="text" required value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="City *" style={{ padding: '9px 10px', borderRadius: '9px', border: '1px solid #CBD5E1' }} />
                <input type="text" value={addrState} onChange={(e) => setAddrState(e.target.value)} placeholder="State" style={{ padding: '9px 10px', borderRadius: '9px', border: '1px solid #CBD5E1' }} />
                <input type="text" value={addrPin} onChange={(e) => setAddrPin(e.target.value)} placeholder="Pincode" style={{ padding: '9px 10px', borderRadius: '9px', border: '1px solid #CBD5E1' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setAddAddrOpen(false)} style={{ backgroundColor: '#F1F5F9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ backgroundColor: '#803160', color: '#FFFFFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                  Save Address
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Add Stakeholder */}
      {addContactOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(14, 24, 40, 0.6)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <form onSubmit={handleAddContactSubmit} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '460px', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #3E103E 0%, #803160 100%)', color: '#FFFFFF', padding: '18px 22px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900 }}>Authorize Team Stakeholder</h3>
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" required value={ctName} onChange={(e) => setCtName(e.target.value)} placeholder="Full Name *" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
              <input type="text" required value={ctRole} onChange={(e) => setCtRole(e.target.value)} placeholder="Role (e.g. CFO / Tech Lead)" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
              <input type="email" required value={ctEmail} onChange={(e) => setCtEmail(e.target.value)} placeholder="Work Email *" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
              <input type="text" value={ctMobile} onChange={(e) => setCtMobile(e.target.value)} placeholder="Mobile Number" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setAddContactOpen(false)} style={{ backgroundColor: '#F1F5F9', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ backgroundColor: '#803160', color: '#FFFFFF', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                  Authorize Contact
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
