import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LegacyLoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await props.searchParams;
  const query = sp.error ? `?error=${encodeURIComponent(sp.error)}` : '';
  redirect(`/admin/login${query}`);
}
