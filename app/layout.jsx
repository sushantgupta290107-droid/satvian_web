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
  keywords: ["satvian", "agriculture AI", "Punjab farmers", "NDVI", "mandi prices", "kisan app"],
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
      </head>
      <body style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
