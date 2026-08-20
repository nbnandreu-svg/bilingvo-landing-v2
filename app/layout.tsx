import type { Metadata } from "next";
import "./globals.css";

const title = "Билингво — спикер говорит, зал понимает речь и материалы";
const description = "Синхронный перевод речи и материалов выступления. Более 100 языков. Российская разработка, в реестре отечественного ПО. Для лекции, конференции и делового мероприятия.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Билингво",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/bilingvo-symbol.png", type: "image/png" }],
    apple: "/bilingvo-symbol.png",
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ru_RU",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Билингво — синхронный перевод речи и материалов" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
