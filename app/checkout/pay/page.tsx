import type { Metadata } from "next";
import { PaddlePay } from "@/components/paddle-pay";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default function Page() {
  return <PaddlePay />;
}
