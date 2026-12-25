import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le client libSQL (Turso) garde ses modules natifs hors du bundle serveur.
  serverExternalPackages: ["@libsql/client", "libsql"],
  poweredByHeader: false,
};

export default nextConfig;
