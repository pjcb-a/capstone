import type { Metadata } from "next";

export const metadata: Metadata = { title: "Health check" };

export default function HealthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
