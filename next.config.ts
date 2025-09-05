import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    '192.168.137.*',   // toda tu subred
    'localhost',
    '127.0.0.1',
    'pc-de-miqueas.local', // si accedes por hostname mDNS
  ],
};

export default nextConfig;
