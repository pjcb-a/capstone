import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  outputFileTracingIncludes: {
    "/motion-lab/**": ["./motion-lab/dist/**/*"],
  },
};

export default nextConfig;
