import { PublicSiteFrame } from "@/components/landing/public-site-chrome";
import { TermsContent } from "@/components/modals/terms-content";

export default function TermsPage() {
  return (
    <PublicSiteFrame reading>
      <TermsContent standalone />
    </PublicSiteFrame>
  );
}
