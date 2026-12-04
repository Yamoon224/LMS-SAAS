export const WISHLIST_REPOSITORY = Symbol("WISHLIST_REPOSITORY");

export interface WishlistEntry {
  courseId: string;
  createdAt: Date;
}

export interface WishlistRepositoryPort {
  /** Idempotent : ajouter une formation déjà présente ne fait rien. */
  add(userId: string, courseId: string, tenantId: string): Promise<void>;
  /** Idempotent : retirer une formation absente ne fait rien. */
  remove(userId: string, courseId: string, tenantId: string): Promise<void>;
  /** Entrées de l'apprenant (dans le tenant si fourni), les plus récemment ajoutées d'abord. */
  listByUser(userId: string, tenantId?: string): Promise<WishlistEntry[]>;
}
