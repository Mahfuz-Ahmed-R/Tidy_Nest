import type { Metadata } from "next";
import { SITE_URL } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Contact Us | Tidy Nest",
  description:
    "Questions, small-space organizing ideas, or feedback? Send a message to Tidy Nest.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
