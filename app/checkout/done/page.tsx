import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutDone } from "@/components/checkout-done";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default function Page() {
  return <Suspense fallback={<div className="min-h-[62vh]" />}><CheckoutDone /></Suspense>;
}
