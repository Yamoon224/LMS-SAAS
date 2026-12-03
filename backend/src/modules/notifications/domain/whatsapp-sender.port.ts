export interface SendWhatsappRequest {
  to: string;
  body: string;
}

/** ENT-56 : passerelle WhatsApp (port). Sans configuration, `isEnabled` renvoie false et rien n'est envoyé. */
export interface WhatsappSenderPort {
  isEnabled(): Promise<boolean>;
  send(request: SendWhatsappRequest): Promise<void>;
}

export const WHATSAPP_SENDER = Symbol("WHATSAPP_SENDER");
