import type { ArgumentsHost } from "@nestjs/common";
import {
  BadGatewayDomainError,
  ConflictDomainError,
  NotFoundDomainError,
  ServiceUnavailableDomainError,
} from "@shared/errors";
import { DomainError } from "@shared/errors/domain-error";

import { DomainErrorFilter } from "./domain-error.filter";

class SomeConflict extends ConflictDomainError {
  readonly code = "CONFLIT_TEST";
}
class SomeBadGateway extends BadGatewayDomainError {
  readonly code = "PASSERELLE_TEST";
}
class SomeUnavailable extends ServiceUnavailableDomainError {
  readonly code = "INDISPONIBLE_TEST";
}
class Plain extends DomainError {
  readonly code = "SIMPLE_TEST";
}

function run(error: DomainError) {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  new DomainErrorFilter().catch(error, host);
  return {
    status: status.mock.calls[0]?.[0] as number,
    body: json.mock.calls[0]?.[0] as Record<string, unknown>,
  };
}

describe("DomainErrorFilter", () => {
  it("garde le mapping exact des erreurs existantes", () => {
    expect(run(new NotFoundDomainError("absent")).status).toBe(404);
  });

  it("mappe les familles d'erreurs par leur classe de base, en conservant le code de la sous-classe", () => {
    expect(run(new SomeConflict("c"))).toMatchObject({
      status: 409,
      body: { code: "CONFLIT_TEST" },
    });
    expect(run(new SomeBadGateway("g"))).toMatchObject({
      status: 502,
      body: { code: "PASSERELLE_TEST" },
    });
    expect(run(new SomeUnavailable("u"))).toMatchObject({
      status: 503,
      body: { code: "INDISPONIBLE_TEST" },
    });
  });

  it("répond 400 pour une erreur de domaine sans famille", () => {
    expect(run(new Plain("p")).status).toBe(400);
  });
});
