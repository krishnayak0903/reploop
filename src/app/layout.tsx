import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import { RepLoopProvider } from "@/components/RepLoopProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "REPLOOP — Small Reps. Daily Momentum.",
  description:
    "Mobile-first beginner fitness loop with short guided workouts stored locally on your device.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050706",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-bg text-ink-primary antialiased">
        <RepLoopProvider>
          <div className="min-h-dvh w-full bg-bg flex justify-center">
            <div className="relative w-full max-w-[430px] min-h-dvh bg-bg bg-top-glow sm:border-x sm:border-white/[0.06] flex flex-col">
              {children}
            </div>
          </div>
        </RepLoopProvider>
      </body>
    </html>
  );
}
