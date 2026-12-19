import type { Metadata } from "next";
import { Golos_Text, Playfair_Display } from "next/font/google";
import "@/styles/globals.scss";
import QueryProvider from "@/providers/QueryProvider";

const sans = Golos_Text({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
});

const serif = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "NOIR — Барбершоп в Бишкеке",
  description: "Мужские стрижки и уход за бородой в центре Бишкека.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
