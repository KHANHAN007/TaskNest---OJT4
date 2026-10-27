export type JoinRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';

export interface JoinRequest {
  id: string;
  projectId: string;
  projectName: string;
  projectCode: string;
  projectColor?: string;
  sentAt: string;
  message: string;
  status: JoinRequestStatus;
}

export interface DirectInvitation {
  id: string;
  projectId: string;
  projectName: string;
  projectCode: string;
  projectColor?: string;
  invitedAt: string;
  inviterName: string;
  inviterRole: string;
  role: 'Owner' | 'Manager' | 'Member' | 'Viewer';
  message: string;
  status: InvitationStatus;
}

export type PersonalInvitationTab = 'direct_invitations' | 'sent_requests';
