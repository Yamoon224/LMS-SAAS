import { IntegrationsFacade } from "@modules/integrations/integrations.facade";
import { Injectable, Logger } from "@nestjs/common";

import type { SendWhatsappRequest, WhatsappSenderPort } from "../domain/whatsapp-sender.port";

/**
 * ENT-56 : adaptateur HTTP générique vers une passerelle WhatsApp (fetch natif, comme la passerelle SMS). La
 * configuration (Admin > environnement WHATSAPP_API_URL / WHATSAPP_API_KEY / WHATSAPP_SENDER_ID) est relue à
 * chaque envoi. Sans URL ni clé, la passerelle est désactivée : aucune requête n'est émise.
 *
 * Contrat attendu de la passerelle : POST JSON { to, from, message } avec `Authorization: Bearer <clé>`,
 * statut 2xx en cas de succès. Un fournisseur au contrat différent se branche en remplaçant cet adaptateur.
 */
@Injectable()
export class HttpWhatsappSenderAdapter implements WhatsappSenderPort {
  private readonly logger = new Logger(HttpWhatsappSenderAdapter.name);

  constructor(private readonly integrations: IntegrationsFacade) {}

  async isEnabled(): Promise<boolean> {
    const { apiUrl, apiKey } = await this.integrations.resolve("WHATSAPP");
    return Boolean(apiUrl && apiKey);
  }

  async send(request: SendWhatsappRequest): Promise<void> {
    const { apiUrl, apiKey, senderId } = await this.integrations.resolve("WHATSAPP");
    if (!apiUrl || !apiKey) {
      this.logger.warn("Passerelle WhatsApp non configurée : message non envoyé.");
      return;
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ to: request.to, from: senderId || undefined, message: request.body }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `La passerelle WhatsApp a répondu avec le statut ${response.status}: ${body.slice(0, 300)}`,
      );
    }
  }
}
