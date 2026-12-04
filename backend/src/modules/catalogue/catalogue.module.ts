import { CourseContentModule } from "@modules/course-content/course-content.module";
import { CoursesModule } from "@modules/courses/courses.module";
import { EnrollmentsModule } from "@modules/enrollments/enrollments.module";
import { LanguagesModule } from "@modules/languages/languages.module";
import { LiveSessionsModule } from "@modules/live-sessions/live-sessions.module";
import { ReviewsModule } from "@modules/reviews/reviews.module";
import { UsersModule } from "@modules/users/users.module";
import { Module } from "@nestjs/common";

import { GetPublicCourseUseCase } from "./application/get-public-course.use-case";
import { GetPublicInstructorUseCase } from "./application/get-public-instructor.use-case";
import { ListPublicCatalogueUseCase } from "./application/list-public-catalogue.use-case";
import { PublicCatalogueController } from "./presentation/public-catalogue.controller";
import { PublicInstructorsController } from "./presentation/public-instructors.controller";

/**
 * Vitrine publique (PUB-02/PUB-03) : agrège courses, course-content, live-sessions, users et languages derrière
 * leurs façades. Module distinct de `courses` car `course-content` dépend déjà de `courses` (pas de cycle).
 */
@Module({
  imports: [CoursesModule, CourseContentModule, LiveSessionsModule, UsersModule, LanguagesModule, EnrollmentsModule, ReviewsModule],
  controllers: [PublicCatalogueController, PublicInstructorsController],
  providers: [ListPublicCatalogueUseCase, GetPublicCourseUseCase, GetPublicInstructorUseCase],
})
export class CatalogueModule {}
