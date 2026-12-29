import LegalPage, { legalMetadata, legalParams } from "../../components/LegalPage";

export const generateStaticParams = legalParams;
export const dynamicParams = false;

export const generateMetadata = ({ params }) => legalMetadata("terms", params.lang);

export default function TermsPage({ params }) {
  return <LegalPage page="terms" path="/termos" lang={params.lang} />;
}
