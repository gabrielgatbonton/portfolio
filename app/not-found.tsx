import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

// Next.js adds <meta name="robots" content="noindex"> to the 404 page itself.
export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" lead="That page does not exist, or it has moved." />
      <Link href="/" className="text-accent underline underline-offset-4">
        Back to the home page
      </Link>
    </>
  );
}
