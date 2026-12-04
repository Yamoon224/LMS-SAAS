import { CoursesModule } from "@modules/courses/courses.module";
import { EnrollmentsModule } from "@modules/enrollments/enrollments.module";
import { Module } from "@nestjs/common";

import {
  AddToWishlistUseCase,
  ListWishlistIdsUseCase,
  ListWishlistUseCase,
  RemoveFromWishlistUseCase,
} from "./application/wishlist.use-cases";
import { WISHLIST_REPOSITORY } from "./domain/wishlist.repository.port";
import { WishlistPrismaRepository } from "./infrastructure/wishlist.prisma-repository";
import { PublicWishlistController } from "./presentation/public-wishlist.controller";
import { WishlistFacade } from "./wishlist.facade";

@Module({
  imports: [CoursesModule, EnrollmentsModule],
  controllers: [PublicWishlistController],
  providers: [
    AddToWishlistUseCase,
    RemoveFromWishlistUseCase,
    ListWishlistUseCase,
    ListWishlistIdsUseCase,
    WishlistFacade,
    { provide: WISHLIST_REPOSITORY, useClass: WishlistPrismaRepository },
  ],
  exports: [WishlistFacade],
})
export class WishlistModule {}
