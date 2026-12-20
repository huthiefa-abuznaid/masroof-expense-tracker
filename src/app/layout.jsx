import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "./globals.css";
import { PreferencesProvider } from "@/context/preferences-context";
import AppShell from "@/components/layout/app-shell";
import { storagePrefix } from "@/config/app-config";
import en from "@/i18n/en";
export const runtime = "nodejs";
export const metadata = {
  applicationName: en.brand,
  description: en.tagline + " " + en.intro,
};
const initialTheme = `(function(){let mode;try{mode=localStorage.getItem('${storagePrefix}theme')}catch{}
document.documentElement.dataset.theme=mode==='dark'||mode==='light'?mode:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()`;
export default function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script>{initialTheme}</script>
      </head>
      <body>
        <PreferencesProvider>
          <AppShell>{children}</AppShell>
        </PreferencesProvider>
      </body>
    </html>
  );
}
