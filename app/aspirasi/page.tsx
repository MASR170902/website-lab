import { AspirasiPageView } from '@/components/sections/aspirasi-views';

export const metadata = {
  title: 'Aspiration Space',
  description:
    'Official feedback, suggestion, and issue-reporting channel for academic, practicum, facility, and security matters at PNS Laboratory.',
  alternates: { canonical: '/aspirasi' },
};

export default function AspirasiPage() {
  return <AspirasiPageView />;
}
