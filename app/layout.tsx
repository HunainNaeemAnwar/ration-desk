import type { Metadata } from "next";
import { DeskProvider } from "./providers";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DeskProvider>
          <Nav />
          {children}
        </DeskProvider>
      </body>
    </html>
  );
}
