import type { Metadata } from "next";
import PortfolioChat from "@/components/chat/PortfolioChat";

export const metadata: Metadata = {
  title: "Portfolio guide",
  description: "Ask about John Paul Jacob's portfolio and projects.",
};

export default function ChatPage() {
  return <PortfolioChat />;
}
