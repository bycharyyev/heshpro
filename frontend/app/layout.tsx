import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HeshMix - Deposit once. Disappear forever.",
  description: "Privacy mixer on zkSync Era. Fully immutable. Zero trust required.",
  metadataBase: new URL("https://heshmix.xyz"),
  openGraph: {
    title: "HeshMix",
    description: "Deposit once. Disappear forever.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-black text-white antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

