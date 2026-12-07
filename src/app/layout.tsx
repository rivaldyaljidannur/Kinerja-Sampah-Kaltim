import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { DatasetProvider } from "@/context/DatasetContext";

export const metadata: Metadata = {
  title: "Kinerja Sampah Kaltim | Klasterisasi K-Means",
  description:
    "Aplikasi pemantauan dan pengelompokan kinerja pengelolaan sampah 10 kabupaten/kota di Provinsi Kalimantan Timur menggunakan algoritma K-Means.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <DatasetProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <Footer />
        </DatasetProvider>
      </body>
    </html>
  );
}
