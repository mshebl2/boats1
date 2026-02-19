import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import LayoutWrapper from "@/components/LayoutWrapper";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.lunayairmarina.com"),
  title: {
    default: "Lunier Marina | لونير مارينا | Bespoke Yacht Management",
    template: "%s | Lunier Marina | لونير مارينا",
  },
  description:
    "Lunier Marina | لونير مارينا delivers concierge-level yacht management, charters, and marina services across the GCC and Mediterranean.",
  alternates: {
    canonical: "https://www.lunayairmarina.com",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/LM Logo.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect to Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Google Fonts */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lily+Script+One&family=Playfair+Display:wght@400;600&family=Poppins:wght@300;400;500;600&display=swap"
        />
      </head>
      <body>
        <LanguageProvider>
          <LayoutWrapper>{children}</LayoutWrapper>
        </LanguageProvider>
      </body>
    </html>
  );
}
