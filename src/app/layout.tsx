import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { AppDataProvider } from "@/context/AppDataContext";
import { InstagramDataProvider } from "@/context/InstagramDataContext";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "InstaClone - Mini Instagram",
  description: "Create. Share. Connect. A premium social experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body
        className={`${outfit.variable} ${plusJakarta.variable} font-sans min-h-full flex flex-col transition-colors duration-200 antialiased`}
      >
        <ThemeProvider>
          <InstagramDataProvider>
            <AuthProvider>
              <AppDataProvider>{children}</AppDataProvider>
            </AuthProvider>
          </InstagramDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}


