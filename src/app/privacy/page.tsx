import { PublicSiteFrame } from "@/components/landing/public-site-chrome";
import { PrivacyContent } from "@/components/modals/privacy-content";

export default function PrivacyPage() {
  return (
    <PublicSiteFrame>
      <PrivacyContent standalone />
    </PublicSiteFrame>
  );
}
