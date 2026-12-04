import { Inject, Injectable } from "@nestjs/common";

import { WISHLIST_REPOSITORY } from "./domain/wishlist.repository.port";
import type { WishlistRepositoryPort } from "./domain/wishlist.repository.port";

/** Seule API publique du module wishlist : consommée par le catalogue pour l'état des cœurs. */
@Injectable()
export class WishlistFacade {
  constructor(@Inject(WISHLIST_REPOSITORY) private readonly repository: WishlistRepositoryPort) {}

  /** Ids des formations de la liste de souhaits de l'utilisateur, les plus récentes d'abord. */
  async listCourseIds(userId: string): Promise<string[]> {
    const entries = await this.repository.listByUser(userId);
    return entries.map((entry) => entry.courseId);
  }
}
