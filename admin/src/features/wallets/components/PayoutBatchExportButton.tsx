"use client";

import { Download } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { downloadPayoutBatchCsv } from "@/features/wallets/api/payout-batch.api";

/**
 * ADM-23 : exporte le lot des reversements approuvés « à payer ». La plateforme n'exécute aucun virement : l'Admin règle
 * depuis sa banque ou son mobile money, puis marque chaque reversement comme exécuté avec sa preuve.
 */
export function PayoutBatchExportButton() {
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    try {
      await downloadPayoutBatchCsv();
    } catch (error) {
      toast.error(error, "Export impossible.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="bg-muted/30 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm">
      <p className="text-muted-foreground">
        Lot à payer : exportez les reversements approuvés, réglez-les depuis votre banque ou mobile
        money, puis marquez chacun comme exécuté avec sa preuve. Aucun virement n’est lancé par la
        plateforme.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void download()}
        disabled={pending}
      >
        <Download aria-hidden="true" /> Exporter le lot (CSV)
      </Button>
    </div>
  );
}
