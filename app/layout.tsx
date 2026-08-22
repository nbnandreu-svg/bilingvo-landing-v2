import type { Metadata } from "next";
import "./globals.css";

const title = "Билингво — спикер говорит, зал понимает речь и материалы";
const description = "Синхронный перевод речи и материалов выступления. Более 100 языков. Российская разработка, в реестре отечественного ПО. Для лекции, конференции и делового мероприятия.";
const assetBase = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Билингво",
  icons: {
    icon: [{ url: `${assetBase}/favicon.svg`, type: "image/svg+xml" }, { url: `${assetBase}/bilingvo-symbol.png`, type: "image/png" }],
    apple: `${assetBase}/bilingvo-symbol.png`,
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ru_RU",
    images: [{ url: `${assetBase}/og.png`, width: 1200, height: 630, alt: "Билингво — синхронный перевод речи и материалов" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [`${assetBase}/og.png`],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
