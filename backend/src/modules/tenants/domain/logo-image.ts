import { DomainError } from "@shared/errors/domain-error";

export class InvalidLogoFileError extends DomainError {
  readonly code = "LOGO_INVALIDE";
}

export class InvalidImageFileError extends DomainError {
  readonly code = "IMAGE_INVALIDE";
}

export { detectImage, IMAGE_MAX_BYTES, LOGO_MAX_BYTES } from "./image-signature";
export type { DetectedImage } from "./image-signature";
