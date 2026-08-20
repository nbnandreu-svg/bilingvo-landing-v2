import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Прототип слушателя — Билингво",
  robots: { index: false, follow: false },
};

export default function ListenLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
