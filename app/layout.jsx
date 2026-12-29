import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata = {
  title: "Meu Check-in Diário",
  description: "Aplicativo simples para registrar check-ins diários",
};

export const viewport = {
  themeColor: "#eef2ed",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={onest.variable}>
      <body>{children}</body>
    </html>
  );
}
