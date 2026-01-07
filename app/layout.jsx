import './globals.css'

export const metadata = {
  title: 'Meu Check-in Diário',
  description: 'Aplicativo simples para registrar check-ins diários',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}

