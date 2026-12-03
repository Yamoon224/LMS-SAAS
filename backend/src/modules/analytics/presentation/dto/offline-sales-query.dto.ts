import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsIn, IsOptional, IsUUID } from "class-validator";

export const OFFLINE_SALE_STATUSES = [
  "PENDING_VALIDATION",
  "ACTIVE",
  "COMPLETED",
  "EXPIRED",
  "SUSPENDED",
  "REFUSED",
] as const;

export class OfflineSalesQueryDto {
  @ApiPropertyOptional({ description: "Défaut : il y a 30 jours" })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: "Défaut : maintenant" })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  tenantId?: string;

  @ApiPropertyOptional({ enum: OFFLINE_SALE_STATUSES })
  @IsOptional()
  @IsIn(OFFLINE_SALE_STATUSES)
  status?: (typeof OFFLINE_SALE_STATUSES)[number];
}
