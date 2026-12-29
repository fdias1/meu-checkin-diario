import { TERMS } from "@/lib/legal";
import LegalPage from "../components/LegalPage";

export const metadata = { title: "Termos de uso | Check-in Diário" };

export default function TermsPage() {
  return <LegalPage {...TERMS} />;
}
