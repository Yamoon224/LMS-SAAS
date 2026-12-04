import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
} from "class-validator";

import { CourseType, ProgressionMode } from "../../domain/course-type";

/** Nettoie une liste de textes : trim, éléments vides retirés (les non-chaînes sont laissées à la validation). */
export function cleanTextList({ value }: { value: unknown }): unknown {
  if (!Array.isArray(value)) return value;
  return value
    .map((item) => (typeof item === "string" ? item.trim() : item))
    .filter((item) => item !== "");
}

export class CreateCourseDto {
  @ApiProperty({ example: "Introduction à la comptabilité" })
  @IsString()
  @Length(2, 200)
  title!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @Length(0, 300)
  subtitle?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: CourseType, default: CourseType.CERTIFYING })
  @IsEnum(CourseType)
  type!: CourseType;

  @ApiProperty({ enum: ProgressionMode, default: ProgressionMode.SEQUENTIAL })
  @IsEnum(ProgressionMode)
  progressionMode!: ProgressionMode;

  @ApiProperty({ example: "fr", default: "fr" })
  @IsString()
  @Length(2, 5)
  sourceLocale!: string;

  @ApiProperty({ example: 25000, description: "0 = gratuit" })
  @IsInt()
  @Min(0)
  price!: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  compareAtPrice?: number;

  @ApiProperty({ example: "XOF", default: "XOF" })
  @IsString()
  @Length(3, 3)
  currency!: string;

  @ApiProperty({ required: false, description: "Durée d'accès en jours ; absent = illimité" })
  @IsOptional()
  @IsInt()
  @Min(1)
  accessDurationDays?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedDurationMinutes?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  coverImageUrl?: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  instructorIds!: string[];

  @ApiProperty({ required: false, type: [String], description: "« Ce que vous allez apprendre » (12 max, 200 caractères)" })
  @IsOptional()
  @Transform(cleanTextList)
  @IsArray()
  @ArrayMaxSize(12)
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  learningObjectives?: string[];

  @ApiProperty({ required: false, type: [String], description: "Prérequis (12 max, 200 caractères)" })
  @IsOptional()
  @Transform(cleanTextList)
  @IsArray()
  @ArrayMaxSize(12)
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  requirements?: string[];
}
