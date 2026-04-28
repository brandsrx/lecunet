import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lecunet.com"),
  title: {
    default: "Lecunet — Generador de Exámenes Profesionales",
    template: "%s | Lecunet",
  },
  description:
    "Lecunet transforma contenido educativo en evaluaciones estructuradas con formato profesional. Genera exámenes con selección múltiple, crucigramas, sopas de letras y más. Exporta a PDF y Word.",
  keywords: [
    "generador de exámenes",
    "evaluaciones educativas",
    "exámenes profesionales",
    "crucigrama educativo",
    "sopa de letras",
    "exportar examen PDF",
    "Lecunet",
    "herramientas para docentes",
  ],
  authors: [{ name: "Lecunet", url: "https://lecunet.com" }],
  creator: "Lecunet",
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "https://lecunet.com",
    siteName: "Lecunet",
    title: "Lecunet — Generador de Exámenes Profesionales",
    description:
      "Transforma contenido educativo en evaluaciones estructuradas. Genera y exporta exámenes profesionales con un clic.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// JSON-LD Structured Data
function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Lecunet",
    url: "https://lecunet.com",
    applicationCategory: "EducationalApplication",
    description:
      "Plataforma de composición de evaluaciones educativas que convierte datos estructurados en exámenes profesionales.",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <head>
        <JsonLd />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <ThemeProvider>
          <Header />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
