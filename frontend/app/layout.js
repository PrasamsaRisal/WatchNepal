import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata = {
  title: {
    default: "WatchNepal — Website monitoring for Nepal",
    template: "%s | WatchNepal",
  },
  description:
    "WatchNepal monitors major Nepali websites for uptime, response time, security signals, SSL expiry and flow checks.",
};

export const viewport = {
  themeColor: "#f2f8f5",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-mist font-sans text-ink antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
