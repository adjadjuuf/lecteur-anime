import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sama Anime — le club des belles histoires",
  description:
    "Découvre les anime qui te ressemblent, trouve ta prochaine obsession et explore les tendances du moment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
