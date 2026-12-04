import { AuditModule } from "@modules/audit/audit.module";
import { CoursesModule } from "@modules/courses/courses.module";
import { EnrollmentsModule } from "@modules/enrollments/enrollments.module";
import { forwardRef, Module } from "@nestjs/common";

import {
  DeleteMyReviewUseCase,
  GetMyReviewUseCase,
  GetReviewSummariesUseCase,
  ListPublicReviewsUseCase,
  ModerateReviewsUseCase,
  UpsertMyReviewUseCase,
} from "./application/review-use-cases";
import { REVIEW_REPOSITORY } from "./domain/review.repository.port";
import { ReviewPrismaRepository } from "./infrastructure/review.prisma-repository";
import { BusinessReviewsController } from "./presentation/business-reviews.controller";
import { PublicReviewsController } from "./presentation/public-reviews.controller";
import { ReviewsFacade } from "./reviews.facade";

@Module({
  imports: [CoursesModule, AuditModule, forwardRef(() => EnrollmentsModule)],
  controllers: [PublicReviewsController, BusinessReviewsController],
  providers: [
    UpsertMyReviewUseCase,
    GetMyReviewUseCase,
    DeleteMyReviewUseCase,
    ListPublicReviewsUseCase,
    ModerateReviewsUseCase,
    GetReviewSummariesUseCase,
    ReviewsFacade,
    { provide: REVIEW_REPOSITORY, useClass: ReviewPrismaRepository },
  ],
  exports: [ReviewsFacade],
})
export class ReviewsModule {}
