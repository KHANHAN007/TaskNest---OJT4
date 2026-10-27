import type { ReactNode } from 'react';
import { WorkspaceLayout } from '../../../app/layouts/WorkspaceLayout';
import { PersonalInvitationsView } from '../components/PersonalInvitationsView';

export interface MyInvitationsPageProps {
  /** Optional teammate's Sidebar component slot */
  sidebarSlot?: ReactNode;
  /** Optional teammate's Navbar component slot */
  navbarSlot?: ReactNode;
}

export function MyInvitationsPage({
  sidebarSlot,
  navbarSlot,
}: MyInvitationsPageProps) {
  return (
    <WorkspaceLayout sidebarSlot={sidebarSlot} navbarSlot={navbarSlot}>
      <PersonalInvitationsView />
    </WorkspaceLayout>
  );
}
