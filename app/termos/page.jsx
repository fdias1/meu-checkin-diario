import LegalPage, { legalMetadata } from "../components/LegalPage";

export const metadata = legalMetadata("terms", "pt");

export default function TermsPage() {
  return <LegalPage page="terms" path="/termos" lang="pt" />;
}
