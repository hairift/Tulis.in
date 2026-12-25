import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content" as const,
};

export const metadata: Metadata = {
  title: "Tulis.in",
  description:
    "Workspace produktivitas local-first dengan block editor, database, personalisasi, dan Material Design 3.",
  applicationName: "Tulis.in",
  icons: {
    icon: "/favicon.svg",
  },
  manifest: "/manifest.webmanifest",
};

const skripTema = `
(function () {
  try {
    var mentah = localStorage.getItem("tulis-preferensi");
    var preferensi = mentah ? JSON.parse(mentah) : {};
    var mode = preferensi.modeTema || "terang";
    var gelap = mode === "gelap" || (mode === "sistem" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.tema = gelap ? "gelap" : "terang";
    document.documentElement.style.colorScheme = gelap ? "dark" : "light";
    if (preferensi.lokal) {
      document.documentElement.lang = preferensi.lokal;
      document.documentElement.dir = preferensi.lokal === "ar" ? "rtl" : "ltr";
    }
  } catch (error) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTema }} />
      </head>
      <body>
        <AppRouterCacheProvider>{children}</AppRouterCacheProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){});});}`,
          }}
        />
      </body>
    </html>
  );
}
