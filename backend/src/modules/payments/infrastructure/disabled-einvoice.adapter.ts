import { Injectable } from "@nestjs/common";

import type { EInvoicePayload, EInvoicePort, EInvoiceSubmission } from "../domain/einvoice";

/**
 * Adaptateur par défaut : la transmission électronique est DÉSACTIVÉE. Aucune API officielle n'est branchée et aucune
 * certification n'est revendiquée (voir docs/facturation-electronique.md). Les factures restent NOT_TRANSMITTED.
 * Un adaptateur réel remplacera ce fournisseur dans PaymentsModule (jeton EINVOICE_PORT).
 */
@Injectable()
export class DisabledEInvoiceAdapter implements EInvoicePort {
  isEnabled(): boolean {
    return false;
  }

  submit(_payload: EInvoicePayload): Promise<EInvoiceSubmission> {
    return Promise.resolve({ outcome: "RETRY", reason: "Transmission électronique désactivée." });
  }
}
