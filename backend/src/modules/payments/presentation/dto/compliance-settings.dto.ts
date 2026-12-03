import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

import { MAX_VAT_RATE_BP, VAT_MODES } from "../../domain/tax";

/** Tous les champs sont optionnels : seuls ceux fournis sont modifiés. Bornes et codes pays revalidés par le domaine. */
export class TaxSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({
    description: "Taux global en points de base (1800 = 18 %)",
    minimum: 0,
    maximum: MAX_VAT_RATE_BP,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_VAT_RATE_BP)
  defaultRateBp?: number;

  @ApiPropertyOptional({
    description: "Taux par pays, ex. { CI: 1800, SN: 1800 } (points de base)",
  })
  @IsOptional()
  @IsObject()
  countryRatesBp?: Record<string, number>;

  @ApiPropertyOptional({ enum: VAT_MODES })
  @IsOptional()
  @IsIn([...VAT_MODES])
  mode?: "INCLUSIVE" | "EXCLUSIVE";

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  legalNote?: string;
}

export class RefundRulesDto {
  @ApiPropertyOptional({ minimum: 0, maximum: 365 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  maxDays?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  maxProgressPercent?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  maxPerLearnerYear?: number;
}

export class UpdateComplianceSettingsDto {
  @ApiPropertyOptional({ type: TaxSettingsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TaxSettingsDto)
  tax?: TaxSettingsDto;

  @ApiPropertyOptional({ type: RefundRulesDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => RefundRulesDto)
  refund?: RefundRulesDto;
}

export class ListEInvoicesQueryDto {
  @ApiPropertyOptional({ enum: ["NOT_TRANSMITTED", "PENDING", "ACCEPTED", "REJECTED"] })
  @IsOptional()
  @IsIn(["NOT_TRANSMITTED", "PENDING", "ACCEPTED", "REJECTED"])
  status?: "NOT_TRANSMITTED" | "PENDING" | "ACCEPTED" | "REJECTED";
}
