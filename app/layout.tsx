import type { Metadata } from "next";
import packageJson from "../package.json";
import "./styles/page.module.css";
import "./styles/fonts.css";
import "./styles/global.css";
import { ToastProvider } from "./components/UI/Toast/ToastContext";

export const metadata: Metadata = {
  title: "Color Palette",
  description: "Extract dominant colors from any image.",
  other: {
    "app-version": packageJson.version,
  },
  icons: {
    icon: [
      {
        url: "/favicons/favicon-32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/favicons/favicon-48.png",
        sizes: "48x48",
        type: "image/png",
      },
    ],
    apple: "/favicons/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Color Palette",
  },
  openGraph: {
    type: "website",
    title: "Color Palette",
    description: "Extract dominant colors from any image.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Color Palette",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Palette",
    description: "Extract dominant colors from any image.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
