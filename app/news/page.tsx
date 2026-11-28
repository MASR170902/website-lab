import { getCmsContent, getDb } from '@/lib/db';
import { NewsEventsView } from '@/components/sections/news-events-view';

export const metadata = {
  title: 'News & Events',
  description:
    'Announcements, technical seminars, workshops, and assistant recruitment schedules at PNS Laboratory.',
  alternates: { canonical: '/news' },
};

export default function NewsPage() {
  const db = getDb();
  const cms = getCmsContent();
  const verifiedNews = db.newsItems.filter(
    (item) => item.title && !(typeof item.href === 'string' && item.href.includes('example.edu')),
  );

  return (
    <NewsEventsView
      verifiedNews={verifiedNews}
      cmsNews={cms.news}
      contactEmail={cms.global.email}
    />
  );
}
