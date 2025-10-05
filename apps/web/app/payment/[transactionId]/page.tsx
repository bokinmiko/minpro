"use client";

import { use } from "react";
import PaymentPage from "@/components/payment/PaymentPage";

interface PageProps {
  params: Promise<{
    transactionId: string;
  }>;
}

export default function Payment({ params }: PageProps) {
  const { transactionId } = use(params);

  return <PaymentPage transactionId={transactionId} />;
}
