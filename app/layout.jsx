import { Inter, Noto_Sans_Gurmukhi } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["100", "200", "300", "400", "500", "600", "700"],
});

const notoGurmukhi = Noto_Sans_Gurmukhi({
  subsets: ["gurmukhi"],
  variable: "--font-gurmukhi",
  display: "swap",
  weight: ["100", "300", "400", "600"],
});

export const metadata = {
  title: "Satvian — Real Agricultural Knowledge for Punjab",
  description:
    "Satvian gives Punjab farmers satellite-backed crop health, live mandi prices, weather-aware spray timing, and govt scheme guidance — in Punjabi, Hindi, and English.",
  keywords: [
    // Core Brand Attack
    "satvian", "satvian solutions", "satvian agriculture", "satvian in", "satvian app", "satvian tech", 
    "satvian it solutions", "satvian software", "satvian web", "real satvian", "satvian punjab",
    // Agritech & Solutions
    "agriculture AI", "agritech solutions", "smart farming solutions", "farm IT solutions", 
    "agricultural technology", "precision agriculture", "farm management software",
    // Punjab Focus
    "Punjab farmers", "kisan app", "kheti badi app", "punjab agriculture", "kisan suvidha", 
    "punjab farming solutions", "smart kisan", "punjabi farmer app",
    // Features
    "NDVI", "mandi prices", "satellite crop monitoring", "weather-aware spray", 
    "govt scheme guidance", "crop health satellite", "farm satellite data"
  ],
  icons: {
    icon: [
      { url: "/satvian-logo-v6.jpg", type: "image/jpeg" },
    ],
    apple: "/satvian-logo-v6.jpg",
    shortcut: "/satvian-logo-v6.jpg",
  },
  openGraph: {
    title: "Satvian — ਸੱਚ · SAT · सत",
    description: "Real knowledge for the land that feeds us.",
    siteName: "Satvian",
    type: "website",
    images: [{ url: "/satvian-logo-v6.jpg" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pa" className={`${inter.variable} ${notoGurmukhi.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        {/* Explicit favicon link for maximum browser compatibility */}
        <link rel="icon" href="/satvian-logo-v6.jpg" type="image/jpeg" />
        <link rel="apple-touch-icon" href="/satvian-logo-v6.jpg" />
        <link rel="shortcut icon" href="/satvian-logo-v6.jpg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "Satvian",
              "operatingSystem": "ANDROID",
              "applicationCategory": "AgriculturalApplication",
              "installUrl": "https://play.google.com/store/apps/details?id=com.satvian.app",
              "url": "https://satvian.in",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "INR"
              },
              "description": "Satvian gives Punjab farmers satellite-backed crop health, live mandi prices, weather-aware spray timing, and govt scheme guidance."
            })
          }}
        />
      </head>
      <body style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
