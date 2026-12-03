import { EventEmitter } from "node:events";

const lookup = jest.fn();
const httpGet = jest.fn();
const httpsGet = jest.fn();

jest.mock("node:dns", () => ({ promises: { lookup: (...a: unknown[]) => lookup(...a) } }));
jest.mock("node:http", () => ({ get: (...a: unknown[]) => httpGet(...a) }));
jest.mock("node:https", () => ({ get: (...a: unknown[]) => httpsGet(...a) }));

import { fetchImageSafely, MAX_IMAGE_BYTES } from "./safe-image-fetcher";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

class FakeRequest extends EventEmitter {
  destroy = jest.fn();
}

/** Configure un faux `get` : appelle le callback avec une réponse pilotée par `drive`. */
function mockGet(
  get: jest.Mock,
  drive: (response: EventEmitter & { statusCode?: number; resume: jest.Mock }, request: FakeRequest) => void,
  statusCode = 200,
) {
  get.mockImplementation((_url: unknown, _options: unknown, cb: (r: unknown) => void) => {
    const request = new FakeRequest();
    const response = Object.assign(new EventEmitter(), { statusCode, resume: jest.fn() });
    setImmediate(() => {
      cb(response);
      drive(response, request);
    });
    return request;
  });
}

describe("fetchImageSafely (réseau simulé)", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    lookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);
  });

  it("downloads a PNG over https", async () => {
    mockGet(httpsGet, (res) => {
      res.emit("data", PNG);
      res.emit("end");
    });
    await expect(fetchImageSafely("https://cdn.test/a.png")).resolves.toEqual(PNG);
    expect(lookup).toHaveBeenCalledWith("cdn.test", { all: true });
    expect(httpsGet.mock.calls[0][1].headers).toEqual({ Accept: "image/png,image/jpeg" });
  });

  it("uses http for http urls and skips DNS for literal public IPs", async () => {
    mockGet(httpGet, (res) => {
      res.emit("data", PNG);
      res.emit("end");
    });
    await expect(fetchImageSafely("http://8.8.8.8/a.png")).resolves.toEqual(PNG);
    expect(lookup).not.toHaveBeenCalled();
    expect(httpGet).toHaveBeenCalled();
  });

  it("pins the validated address in the custom lookup (no second DNS resolution)", async () => {
    mockGet(httpsGet, (res) => res.emit("end"));
    await fetchImageSafely("https://cdn.test/a.png");
    const customLookup = httpsGet.mock.calls[0][1].lookup;
    const single = jest.fn();
    customLookup("cdn.test", {}, single);
    expect(single).toHaveBeenCalledWith(null, "93.184.216.34", 4);
    const all = jest.fn();
    customLookup("cdn.test", { all: true }, all);
    expect(all).toHaveBeenCalledWith(null, [{ address: "93.184.216.34", family: 4 }]);
  });

  it("refuses hosts resolving to a private address, even if one record is public", async () => {
    lookup.mockResolvedValue([
      { address: "93.184.216.34", family: 4 },
      { address: "10.0.0.1", family: 4 },
    ]);
    await expect(fetchImageSafely("https://rebind.test/a.png")).resolves.toBeNull();
    expect(httpsGet).not.toHaveBeenCalled();
  });

  it("refuses when DNS returns nothing or fails", async () => {
    lookup.mockResolvedValueOnce([]);
    await expect(fetchImageSafely("https://x.test/a.png")).resolves.toBeNull();
    lookup.mockRejectedValueOnce(new Error("ENOTFOUND"));
    await expect(fetchImageSafely("https://x.test/a.png")).resolves.toBeNull();
  });

  it("returns null on non-200 responses (redirects included) and drains the body", async () => {
    let drained: jest.Mock | undefined;
    mockGet(
      httpsGet,
      (res) => {
        drained = res.resume;
      },
      302,
    );
    await expect(fetchImageSafely("https://cdn.test/a.png")).resolves.toBeNull();
    expect(drained).toHaveBeenCalled();
  });

  it("aborts when the body exceeds the size limit", async () => {
    let req: FakeRequest | undefined;
    mockGet(httpsGet, (res, request) => {
      req = request;
      res.emit("data", Buffer.alloc(MAX_IMAGE_BYTES + 1));
    });
    await expect(fetchImageSafely("https://cdn.test/big.png")).resolves.toBeNull();
    expect(req?.destroy).toHaveBeenCalled();
  });

  it("rejects non PNG/JPEG content regardless of the announced type", async () => {
    mockGet(httpsGet, (res) => {
      res.emit("data", Buffer.from("<svg/>"));
      res.emit("end");
    });
    await expect(fetchImageSafely("https://cdn.test/a.png")).resolves.toBeNull();
  });

  it("returns null on response error, request error and timeout", async () => {
    mockGet(httpsGet, (res) => res.emit("error", new Error("reset")));
    await expect(fetchImageSafely("https://cdn.test/a.png")).resolves.toBeNull();

    mockGet(httpsGet, (_res, req) => req.emit("error", new Error("boom")));
    await expect(fetchImageSafely("https://cdn.test/a.png")).resolves.toBeNull();

    let req: FakeRequest | undefined;
    mockGet(httpsGet, (_res, request) => {
      req = request;
      request.emit("timeout");
    });
    await expect(fetchImageSafely("https://cdn.test/a.png")).resolves.toBeNull();
    expect(req?.destroy).toHaveBeenCalled();
  });

  it("accepts a bracketed IPv6 literal only when public", async () => {
    await expect(fetchImageSafely("http://[::1]/a.png")).resolves.toBeNull();
    expect(httpGet).not.toHaveBeenCalled();
  });
});
