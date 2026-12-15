import { PolicyPageView } from '@/components/sections/PolicyPageView';
import { getStorefrontData } from '@/lib/cms/repository';

export const dynamic = 'force-dynamic';

export default async function TermsPolicyPage() {
  const { site } = await getStorefrontData();

  return (
    <PolicyPageView
      brandName={site.brand.name}
      eyebrow="Legal & Orders"
      title={site.policies.termsTitle}
      body={site.policies.termsBody}
      whatsappNumber={site.footer.whatsappNumber}
      email={site.findUs.email}
    />
  );
}
