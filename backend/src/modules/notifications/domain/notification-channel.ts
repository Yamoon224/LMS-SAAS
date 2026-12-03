/** Section 12.7: canaux de notification pris en charge. */
export enum NotificationChannel {
  EMAIL = "EMAIL",
  SMS = "SMS",
  IN_APP = "IN_APP",
  /** ENT-56 : rappels de sessions live ; désactivé tant que la passerelle WhatsApp n'est pas configurée. */
  WHATSAPP = "WHATSAPP",
}
