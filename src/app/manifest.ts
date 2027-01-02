import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FinanceCap-tw",
    short_name: "FinanceCap",
    description:
      "Taiwan Stock-Futures Arbitrage Terminal, Basis Monitor & Strategy Simulation Suite",
    start_url: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#0b0e14",
    theme_color: "#0b0e14",
    categories: ["finance", "education", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
