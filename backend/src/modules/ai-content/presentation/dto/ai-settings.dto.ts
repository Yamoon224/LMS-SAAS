import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min, ValidateNested } from "class-validator";

import { MAX_AI_COST, MAX_AI_LIMIT } from "../../domain/ai-settings";

/** Tous les champs sont optionnels : seuls ceux fournis sont modifiés. Bornes revalidées par le domaine. */
export class AiCostsDto {
  @ApiPropertyOptional({ minimum: 0, maximum: MAX_AI_COST })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AI_COST)
  outline?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: MAX_AI_COST })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AI_COST)
  module?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: MAX_AI_COST })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AI_COST)
  quiz?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: MAX_AI_COST })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AI_COST)
  exam?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: MAX_AI_COST })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AI_COST)
  cover?: number;
}

export class AiLimitsDto {
  @ApiPropertyOptional({ minimum: 1, maximum: MAX_AI_LIMIT })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AI_LIMIT)
  tenantPerMinute?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: MAX_AI_LIMIT })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AI_LIMIT)
  tenantPerDay?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: MAX_AI_LIMIT })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AI_LIMIT)
  userPerMinute?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: MAX_AI_LIMIT })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AI_LIMIT)
  userPerDay?: number;
}

export class UpdateAiSettingsDto {
  @ApiPropertyOptional({ type: AiCostsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => AiCostsDto)
  costs?: AiCostsDto;

  @ApiPropertyOptional({ type: AiLimitsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => AiLimitsDto)
  limits?: AiLimitsDto;
}
