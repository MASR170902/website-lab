import { getCmsContent, getDb } from '@/lib/db';
import {
  ResearchPublicationsView,
  type ResearchAreaData,
} from '@/components/sections/research-publications-view';

export const metadata = {
  title: 'Research & Publications',
  description:
    'Research domains, laboratory methodology, and verified publications at PNS Laboratory (Programming & Network Security Lab).',
  alternates: { canonical: '/research' },
};

export default function ResearchPage() {
  const db = getDb();
  const cms = getCmsContent();
  const researchAreas = db.researchAreas as unknown as ResearchAreaData[];
  const verifiedPublications = db.publications.filter(
    (pub) =>
      pub.title &&
      pub.authors &&
      pub.journal &&
      !(pub.authors === 'PNS Lab Research Group' && ['pub-1', 'pub-2', 'pub-3'].includes(pub.id)),
  );

  return (
    <ResearchPublicationsView
      researchAreas={researchAreas}
      verifiedPublications={verifiedPublications}
      cmsResearch={cms.research}
      contactEmail={cms.global.email}
    />
  );
}
