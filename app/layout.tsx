import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../css/style.css";

import { CartProvider } from "../components/cart/CartProvider";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";

export const metadata: Metadata = {
  title: { default: "AK CARDS — Wedding Invitations & Printing", template: "%s — AK CARDS" },
  description: "AK CARDS designs and prints wedding invitations, save-the-dates, return gifts and more — customised, boxed and delivered.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body><CartProvider><Header />{children}<Footer /></CartProvider></body></html>;
}
