import type { ArgumentsHost } from "@nestjs/common";
import {
  BadGatewayDomainError,
  ConflictDomainError,
  NotFoundDomainError,
  PaymentRequiredDomainError,
  ServiceUnavailableDomainError,
  TooManyRequestsDomainError,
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
class SomePayment extends PaymentRequiredDomainError {
  readonly code = "PAIEMENT_TEST";
}
class SomeThrottle extends TooManyRequestsDomainError {
  readonly code = "LIMITE_TEST";
  readonly retryAfterSeconds = 42;
}
class Plain extends DomainError {
  readonly code = "SIMPLE_TEST";
}

function run(error: DomainError) {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const setHeader = jest.fn();
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status, setHeader }) }),
  } as unknown as ArgumentsHost;
  new DomainErrorFilter().catch(error, host);
  return {
    status: status.mock.calls[0]?.[0] as number,
    setHeader,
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

  it("mappe 402 et 429 avec l'en-tête Retry-After", () => {
    expect(run(new SomePayment("p"))).toMatchObject({
      status: 402,
      body: { code: "PAIEMENT_TEST" },
    });
    const limited = run(new SomeThrottle("t"));
    expect(limited).toMatchObject({
      status: 429,
      body: { code: "LIMITE_TEST", retryAfterSeconds: 42 },
    });
    expect(limited.setHeader).toHaveBeenCalledWith("Retry-After", "42");
  });

  it("répond 400 pour une erreur de domaine sans famille", () => {
    expect(run(new Plain("p")).status).toBe(400);
  });
});
