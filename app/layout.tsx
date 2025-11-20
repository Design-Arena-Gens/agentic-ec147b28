import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Analizador de Velas Chinas",
  description: "Análisis de patrones de velas chinas, tendencias y backtesting",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased bg-gray-900 text-white">
        {children}
      </body>
    </html>
  );
}
