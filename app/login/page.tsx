import { redirect } from 'next/navigation';

export default async function LegacyLoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await props.searchParams;
  const query = sp.error ? `?error=${encodeURIComponent(sp.error)}` : '';
  redirect(`/admin/login${query}`);
}
