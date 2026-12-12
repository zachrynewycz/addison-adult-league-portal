import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't generate AGENTS.md / upgrade reminders on `next dev`.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return [{ source: "/", destination: "/schedule", permanent: false }];
  },
};

export default nextConfig;
