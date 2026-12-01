import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Développement sur le réseau local : le back-office est joignable depuis d'autres appareils via un nom de domaine joker
  // (ex. admin.192-168-1-4.sslip.io) ; Next doit l'autoriser comme origine du serveur de développement.
  allowedDevOrigins: ["*.sslip.io"],
  // Permet de construire dans un autre dossier (NEXT_DIST_DIR=.next-build) sans écraser un `next dev` en cours.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Image Docker uniquement (NEXT_OUTPUT=standalone) : sortie autonome tracée depuis la racine du monorepo.
  ...(process.env.NEXT_OUTPUT === "standalone"
    ? { output: "standalone" as const, outputFileTracingRoot: path.join(__dirname, "..") }
    : {}),
};

export default nextConfig;
