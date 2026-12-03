import { TenantsFacade } from "@modules/tenants/tenants.facade";
import { Injectable } from "@nestjs/common";

import type { AiAssetStoragePort } from "../domain/ai-assets.port";

/** Stockage public des fichiers générés : délégué au module tenants (même dossier et même route que les logos). */
@Injectable()
export class TenantsAssetStorageAdapter implements AiAssetStoragePort {
  constructor(private readonly tenants: TenantsFacade) {}

  storeImage(content: Buffer): Promise<string> {
    return this.tenants.storePublicImage(content);
  }

  storePdf(content: Buffer): Promise<string> {
    return this.tenants.storePublicPdf(content);
  }

  remove(url: string): Promise<void> {
    return this.tenants.removePublicFile(url);
  }
}
