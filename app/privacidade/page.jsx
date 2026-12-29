import { PRIVACY } from "@/lib/legal";
import LegalPage from "../components/LegalPage";

export const metadata = { title: "Política de privacidade | Check-in Diário" };

export default function PrivacyPage() {
  return <LegalPage {...PRIVACY} />;
}
