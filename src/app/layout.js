import "./globals.css";

export const metadata = {
  title: "Painel de Projetos",
  description: "Acompanhe projetos feitos e em desenvolvimento",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
