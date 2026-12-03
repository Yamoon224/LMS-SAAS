import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

import {
  BILLING_ADDRESS_MAX,
  BILLING_NAME_MAX,
  BILLING_TAX_ID_MAX,
} from "../../domain/billing-profile";

/** Informations de facturation facultatives : un champ absent ou vide est effacé. */
export class SaveBillingProfileDto {
  @ApiPropertyOptional({ description: "Raison sociale de l'acheteur" })
  @IsOptional()
  @IsString()
  @MaxLength(BILLING_NAME_MAX * 2)
  companyName?: string;

  @ApiPropertyOptional({ description: "Numéro d'identification fiscale (NIF)" })
  @IsOptional()
  @IsString()
  @MaxLength(BILLING_TAX_ID_MAX * 2)
  taxId?: string;

  @ApiPropertyOptional({ description: "Adresse de facturation" })
  @IsOptional()
  @IsString()
  @MaxLength(BILLING_ADDRESS_MAX * 2)
  address?: string;
}
