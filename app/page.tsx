import { getCmsContent } from '@/lib/db';
import { HomeContent } from '@/components/sections/home-content';

export default async function Home() {
  const cms = getCmsContent();
  return (
    <HomeContent
      cms={{
        hero: cms.hero,
        about: cms.about,
        practicum: cms.practicum,
        contact: cms.contact,
        global: cms.global,
      }}
    />
  );
}
