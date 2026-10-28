export type ProjectRole = 'Owner' | 'Manager' | 'Member';

export interface ProjectMember {
  id: string;
  name: string;
  email: string;
  role: ProjectRole;
  avatarText: string;
  avatarColor: string;
  joinedAt: string;
  isCurrentUser?: boolean;
}

export interface SentInvitation {
  id: string;
  email: string;
  invitedByName: string;
  invitedAt: string;
  role: ProjectRole;
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED';
  avatarText: string;
  avatarColor: string;
}

export interface ProjectJoinRequest {
  id: string;
  name: string;
  email: string;
  avatarText: string;
  avatarColor: string;
  requestedAt: string;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export type ProjectMemberTab = 'members' | 'invitations' | 'requests';
