import { ApiError } from "@/lib/api-client";

/** GET /admin/wallets/payouts/batch.csv (permission payouts.execute) : télécharge le lot « à payer » (CSV UTF-8, `;`). */
export async function downloadPayoutBatchCsv(): Promise<void> {
  const response = await fetch("/api/backend/admin/wallets/payouts/batch.csv", {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      response.status === 403 ? "Permission insuffisante." : "Export impossible.",
    );
  }
  const blob = new Blob([await response.text()], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `reversements-a-payer-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
