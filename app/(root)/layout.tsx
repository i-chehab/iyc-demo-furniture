import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sahn Atelier — IYC concept demo",
  robots: { index: false, follow: false },
  alternates: { languages: { en: "/en/", ar: "/ar/" } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#eee7dc", color: "#211b16" }}>{children}</body>
    </html>
  );
}
