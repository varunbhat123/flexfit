import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { NavBar } from "@/components/NavBar";
import { AIAssistantWidget } from "@/components/ai-assistant-modal";

export const metadata: Metadata = {
  title: "FlexFit Studio",
  description: "Class booking and membership management for FlexFit Studio.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-[#090a0f] text-[#f8fafc] antialiased selection:bg-[#ccff00] selection:text-[#090a0f]">
        <Providers>
          <div className="relative flex min-h-screen flex-col bg-[#090a0f]">
            <NavBar />
            <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </main>
            <AIAssistantWidget />
          </div>
        </Providers>
      </body>
    </html>
  );
}


