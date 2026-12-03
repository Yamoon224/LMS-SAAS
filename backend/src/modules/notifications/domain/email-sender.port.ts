export interface EmailAttachment {
  filename: string;
  content: string;
  contentType: string;
}

export interface SendEmailRequest {
  to: string;
  subject: string;
  body: string;
  /** ENT-56 : pièces jointes (ex. invitation .ics d'une session live). */
  attachments?: EmailAttachment[];
}

export interface EmailSenderPort {
  send(request: SendEmailRequest): Promise<void>;
}

export const EMAIL_SENDER = Symbol("EMAIL_SENDER");
