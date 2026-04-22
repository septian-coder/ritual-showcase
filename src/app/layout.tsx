import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import BGMPlayer from "@/components/layout/BGMPlayer";
import MagicalParticles from "@/components/effects/MagicalParticles";
import ChibiAgent from "@/components/effects/ChibiAgent";
import VideoBackground from "@/components/effects/VideoBackground";
import AuthProvider from "@/components/auth/AuthProvider";

export const metadata: Metadata = {
  title: "RITUAL // SHOWCASE — Sovereign AI Gallery",
  description: "A community-owned wallpaper showcase powered by Ritual. Upload, sync, and deploy your finest visual assets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <VideoBackground />
          <MagicalParticles />
          <Navbar />
          <main style={{ flex: 1, zIndex: 1, position: 'relative' }}>{children}</main>
          <ChibiAgent />
          <BGMPlayer />
        </AuthProvider>
      </body>
    </html>
  );
}
