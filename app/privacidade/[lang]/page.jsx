import LegalPage, { legalMetadata, legalParams } from "../../components/LegalPage";

export const generateStaticParams = legalParams;
export const dynamicParams = false;

export const generateMetadata = ({ params }) => legalMetadata("privacy", params.lang);

export default function PrivacyPage({ params }) {
  return <LegalPage page="privacy" path="/privacidade" lang={params.lang} />;
}
