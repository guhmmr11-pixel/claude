import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Inter variável auto-hospedada (pacote @fontsource-variable/inter, licença OFL).
// O build não depende de download de fonte remota.
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap"
});

// Space Grotesk variável (licença OFL) para títulos.
const display = localFont({
  src: "../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "300 700",
  display: "swap"
});

const title = "Sinal Digital | Tecnologia, infraestrutura e conectividade para empresas";
const description =
  "A Sinal Digital fornece equipamentos e serviços de tecnologia para empresas: computadores, áudio e vídeo, redes, climatização e segurança, com faturamento direto pelo fabricante ou distribuidor e atendimento consultivo desde 2011.";

// Domínio definitivo, informado no build (ex.: NEXT_PUBLIC_SITE_URL=https://www.exemplo.com.br).
// Sem ele, o site funciona normalmente, só sem endereço canônico e sem URL absoluta no Open Graph.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title,
  description,
  applicationName: "Sinal Digital",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Sinal Digital",
    title,
    description,
    ...(siteUrl ? { url: "/" } : {})
  }
};

export const viewport: Viewport = {
  themeColor: "#020611"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
