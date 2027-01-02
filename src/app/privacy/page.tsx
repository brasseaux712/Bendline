import { PublicSiteFrame } from "@/components/landing/public-site-chrome";
import { PrivacyContent } from "@/components/modals/privacy-content";

export default function PrivacyPage() {
  return (
    <PublicSiteFrame reading>
      <PrivacyContent standalone />
    </PublicSiteFrame>
  );
}
