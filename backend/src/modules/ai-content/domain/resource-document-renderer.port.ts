import type { ResourceDocument } from "./resource-document";

/** Rendu d'un document de ressources en PDF (le moteur de rendu reste dans l'infrastructure). */
export interface ResourceDocumentRendererPort {
  render(document: ResourceDocument): Promise<Buffer>;
}

export const RESOURCE_DOCUMENT_RENDERER = Symbol("RESOURCE_DOCUMENT_RENDERER");
