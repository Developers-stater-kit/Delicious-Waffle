import { PolicyPageView } from '@/components/sections/PolicyPageView';
import { getStorefrontData } from '@/lib/cms/repository';

export const dynamic = 'force-dynamic';

export default async function FoodSafetyPolicyPage() {
  const { site } = await getStorefrontData();

  return (
    <PolicyPageView
      brandName={site.brand.name}
      eyebrow="Kitchen Standards"
      title={site.policies.foodSafetyTitle}
      body={site.policies.foodSafetyBody}
      whatsappNumber={site.footer.whatsappNumber}
      email={site.findUs.email}
    />
  );
}
