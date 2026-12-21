import { afterEach, describe, expect, it, vi } from "vitest";
import { appHref, DEFAULT_APP_URL, resolveAppUrl } from "../../src/lib/app-link";

describe("resolveAppUrl", () => {
  it("acepta https y devuelve la URL normalizada", () => {
    expect(resolveAppUrl("https://socialengine.nlabs.com.ar")).toBe(
      "https://socialengine.nlabs.com.ar/",
    );
    expect(resolveAppUrl("  https://app.x.com/entrar  ")).toBe("https://app.x.com/entrar");
  });

  it("acepta http solo hacia localhost o 127.0.0.1", () => {
    expect(resolveAppUrl("http://localhost:5173")).toBe("http://localhost:5173/");
    expect(resolveAppUrl("http://127.0.0.1:5173")).toBe("http://127.0.0.1:5173/");
  });

  it.each([
    ["http público", "http://app.x.com"],
    ["sin protocolo", "app.x.com"],
    ["https sin las dos barras", "https:socialengine.nlabs.com.ar"],
    ["javascript:", "javascript:alert(1)"],
    ["vacío", ""],
    ["solo espacios", "   "],
    ["undefined", undefined],
  ])("rechaza %s", (_name, raw) => {
    expect(resolveAppUrl(raw)).toBeUndefined();
  });
});

describe("appHref", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sin variable usa la app de producción y no avisa", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(appHref(undefined)).toBe(DEFAULT_APP_URL);
    expect(appHref("")).toBe(DEFAULT_APP_URL);
    expect(DEFAULT_APP_URL).toBe("https://socialengine.nlabs.com.ar/");
    expect(warn).not.toHaveBeenCalled();
  });

  it("con una URL inválida avisa una vez nombrando APP_URL y usa la de producción", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(appHref("app.x.com")).toBe(DEFAULT_APP_URL);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain("APP_URL");
  });

  it("con una URL válida la usa", () => {
    expect(appHref("https://otra.app/")).toBe("https://otra.app/");
  });
});
