import { getCmsContent, getDb } from '@/lib/db';
import { TeamDirectoryView } from '@/components/sections/team-directory';

export const metadata = {
  title: 'Team & Organization Structure',
  description:
    'Leadership, coordinators, administration, and functional divisions at PNS Laboratory (Programming & Network Security Lab), Telkom University Purwokerto.',
  alternates: { canonical: '/team' },
};

export default function TeamPage() {
  const db = getDb();
  const cms = getCmsContent();
  return (
    <TeamDirectoryView
      organizationMembers={db.organizationMembers}
      cmsTeam={cms.team}
      contactEmail={cms.global.email}
    />
  );
}
