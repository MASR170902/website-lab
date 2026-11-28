import { AspirasiStatusPageView } from '@/components/sections/aspirasi-views';

export const metadata = {
  title: 'Track Aspiration Status',
  description:
    'Check the review progress of your submission using your unique reference code.',
  robots: { index: false, follow: false },
};

export default function AspirasiStatusPage() {
  return <AspirasiStatusPageView />;
}
