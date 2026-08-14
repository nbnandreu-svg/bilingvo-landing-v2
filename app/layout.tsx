import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Билингво — спикер говорит, слушатели понимают",
  description: "Синхронный перевод речи и материалов для лекций, конференций и деловых мероприятий. В браузере слушателя. Систему можно поставить у вас.",
  metadataBase: new URL("https://bilingvo-apc.nbnandreu.chatgpt.site"),
  openGraph: { title: "Билингво — спикер говорит, слушатели понимают", description: "Синхронный перевод речи и материалов. Без установки. Можно поставить у вас.", type: "website" },
  twitter: { card: "summary", title: "Билингво — спикер говорит, слушатели понимают", description: "Синхронный перевод речи и материалов. Без установки. Можно поставить у вас." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
