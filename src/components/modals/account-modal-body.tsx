"use client";

import { AccountBillingContent } from "@/components/modals/account-billing-content";
import { StudyRoute } from "@/components/providers/study-route";

export function AccountModalBody({
  onDeleted,
}: {
  onDeleted: () => void;
}) {
  return (
    <StudyRoute>
      <AccountBillingContent inModal onDeleted={onDeleted} />
    </StudyRoute>
  );
}
