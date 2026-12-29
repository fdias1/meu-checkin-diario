import LegalPage, { legalMetadata } from "../components/LegalPage";

export const metadata = legalMetadata("privacy", "pt");

export default function PrivacyPage() {
  return <LegalPage page="privacy" path="/privacidade" lang="pt" />;
}
