"use client";

import { use } from "react";
import PaymentStatusPage from "@/components/payment/PaymentStatusPage";

interface PageProps {
  params: Promise<{
    transactionId: string;
  }>;
}

export default function PaymentStatus({ params }: PageProps) {
  const { transactionId } = use(params);

  return <PaymentStatusPage transactionId={transactionId} />;
}
