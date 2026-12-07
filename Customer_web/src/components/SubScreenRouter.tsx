import React from 'react';
import { EmptyStateCard } from './EmptyStateCard';
import { EnquiryDeskView } from './EnquiryDeskView';
import { SupportHelpDeskView } from './SupportHelpDeskView';
import type { SupportTicketPayload } from './SupportHelpDeskView';
import { QuotationsView } from './QuotationsView';
import type { CreateQuotationPayload, RespondQuotationPayload } from './QuotationsView';
import { MeetingsView } from './MeetingsView';
import type { CreateMeetingPayload, RespondMeetingPayload } from './MeetingsView';
import { DocumentsView } from './DocumentsView';
import type { CreateDocumentPayload, RespondDocumentPayload } from './DocumentsView';
import { ContractsView } from './ContractsView';
import type { CreateContractPayload, RespondContractPayload } from './ContractsView';
import { SettingsView } from './SettingsView';
import type { PortalSettingsPayload, ChangePasswordPayload } from './SettingsView';

interface SubScreenRouterProps {
  subScreen: string;
  data: any;
  onCreateQuotation?: (payload: CreateQuotationPayload) => Promise<void> | void;
  onRespondQuotation: (id: string, payload: RespondQuotationPayload) => Promise<void> | void;
  onCreateMeeting?: (payload: CreateMeetingPayload) => Promise<void> | void;
  onRespondMeeting?: (id: string, payload: RespondMeetingPayload) => Promise<void> | void;
  onCreateDocument?: (payload: CreateDocumentPayload) => Promise<void> | void;
  onRespondDocument?: (id: string, payload: RespondDocumentPayload) => Promise<void> | void;
  onDeleteDocument?: (id: string) => Promise<void> | void;
  onCreateContract?: (payload: CreateContractPayload) => Promise<void> | void;
  onRespondContract?: (id: string, payload: RespondContractPayload) => Promise<void> | void;
  onDeleteContract?: (id: string) => Promise<void> | void;
  onNavigateToWorkspace?: (target: 'projects' | 'billing') => void;
  onOpenTicketModal: () => void;
  onOpenFeedbackModal: () => void;
  onUpdateEnquiry: (id: string, updatedTitle: string, updatedDesc: string, updatedPriority: string, updatedStatus: string) => void;
  onDeleteEnquiry: (id: string) => void;
  onCreateSupportTicket?: (payload: SupportTicketPayload) => Promise<any> | any;
  onReplySupportTicket?: (
    ticketId: string,
    message: string,
    senderName: string,
    senderMobile: string
  ) => Promise<void> | void;
  onLinkTicketContext?: (
    ticketId: string,
    context: {
      projectId?: string;
      projectCode?: string;
      projectName?: string;
      relatedEnquiryRef?: string;
      relatedEnquiryTitle?: string;
    }
  ) => Promise<void> | void;
  whatsappNotifications: boolean;
  emailAlerts: boolean;
  onToggleWhatsApp: () => void;
  onToggleEmail: () => void;
  onSaveSettings?: (payload: PortalSettingsPayload) => Promise<{ ok: boolean; message: string }> | void;
  onChangePassword?: (payload: ChangePasswordPayload) => Promise<{ ok: boolean; message: string }>;
}

export const SubScreenRouter: React.FC<SubScreenRouterProps> = ({
  subScreen,
  data,
  onCreateQuotation,
  onRespondQuotation,
  onCreateMeeting,
  onRespondMeeting,
  onCreateDocument,
  onRespondDocument,
  onDeleteDocument,
  onCreateContract,
  onRespondContract,
  onDeleteContract,
  onNavigateToWorkspace,
  onOpenTicketModal,
  onOpenFeedbackModal,
  onUpdateEnquiry,
  onDeleteEnquiry,
  onCreateSupportTicket,
  onReplySupportTicket,
  onLinkTicketContext,
  whatsappNotifications,
  emailAlerts,
  onToggleWhatsApp,
  onToggleEmail,
  onSaveSettings,
  onChangePassword,
}) => {
  switch (subScreen) {
    case 'quotes':
      return (
        <QuotationsView
          quotations={data.quotations || []}
          customer={data.customer}
          onCreateQuotation={onCreateQuotation}
          onRespondQuotation={onRespondQuotation}
          onNavigateToWorkspace={onNavigateToWorkspace}
        />
      );

    case 'meetings':
      return (
        <MeetingsView
          meetings={data.upcomingMeetings || []}
          projects={[...(data.activeProjects || []), ...(data.completedProjects || [])]}
          customer={data.customer}
          onCreateMeeting={onCreateMeeting}
          onRespondMeeting={onRespondMeeting || (() => {})}
        />
      );

    case 'documents':
      return (
        <DocumentsView
          documents={data.documents || []}
          projects={[...(data.activeProjects || []), ...(data.completedProjects || [])]}
          customer={data.customer}
          onCreateDocument={onCreateDocument}
          onRespondDocument={onRespondDocument}
          onDeleteDocument={onDeleteDocument}
        />
      );

    case 'contracts':
      return (
        <ContractsView
          contracts={data.contracts || []}
          projects={[...(data.activeProjects || []), ...(data.completedProjects || [])]}
          customer={data.customer}
          onCreateContract={onCreateContract}
          onRespondContract={onRespondContract || (() => {})}
          onDeleteContract={onDeleteContract}
        />
      );

    case 'tickets':
      return (
        <EnquiryDeskView
          tickets={data.tickets || []}
          onOpenEnquiryModal={onOpenTicketModal}
          onUpdateEnquiry={onUpdateEnquiry}
          onDeleteEnquiry={onDeleteEnquiry}
        />
      );

    case 'helpdesk':
      return (
        <SupportHelpDeskView
          customerName={data.customer?.name || 'Customer'}
          customerMobile={data.customer?.mobile || ''}
          companyName={data.customer?.companyName || 'Balaji Enterprise Client'}
          tickets={data.tickets || []}
          projects={[...(data.activeProjects || []), ...(data.completedProjects || [])]}
          onCreateSupportTicket={onCreateSupportTicket}
          onReplyTicket={onReplySupportTicket}
          onLinkTicketContext={onLinkTicketContext}
          onUpdateTicketStatus={(tck, nextStatus) =>
            onUpdateEnquiry(
              tck._id || tck.ticketId,
              tck.title || tck.subject || 'Support Ticket',
              tck.description || '',
              tck.priority || 'High',
              nextStatus
            )
          }
        />
      );

    case 'feedback':
      return (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0E1828', margin: 0 }}>
              Customer Satisfaction (CSAT) & Reviews
            </h2>
            <button
              type="button"
              onClick={onOpenFeedbackModal}
              style={{
                backgroundColor: '#B58A45',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '8px 16px',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              ★ Rate Us
            </button>
          </div>

          {(!data.feedbacks || data.feedbacks.length === 0) ? (
            <EmptyStateCard
              icon="feedback"
              title="No Reviews Submitted Yet"
              subtitle="Share your experience and thoughts about our services by clicking '★ Rate Us' above."
              actionText="★ Rate Us"
              onAction={onOpenFeedbackModal}
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
              {data.feedbacks.map((fb: any) => (
                <div key={fb._id} style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid #F2EAEF',
                  boxShadow: '0 4px 12px rgba(128,49,96,0.05)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div>
                      {[1, 2, 3, 4, 5].map(st => (
                        <span key={st} style={{ color: fb.overallRating >= st ? '#F59E0B' : '#CBD5E1', fontSize: '18px' }}>★</span>
                      ))}
                    </div>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>{fb.createdAt}</span>
                  </div>
                  <p style={{ margin: 0, fontStyle: 'italic', fontSize: '13px', color: '#334155' }}>
                    "{fb.writtenFeedback}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case 'settings':
      return (
        <SettingsView
          key={`${data.customer?.id || 'guest'}_${Boolean(data.customer?.portalSecuritySettings)}`}
          data={data}
          whatsappNotifications={whatsappNotifications}
          emailAlerts={emailAlerts}
          onToggleWhatsApp={onToggleWhatsApp}
          onToggleEmail={onToggleEmail}
          onSaveSettings={onSaveSettings}
          onChangePassword={onChangePassword}
        />
      );

    default:
      return null;
  }
};
