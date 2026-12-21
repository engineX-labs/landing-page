import { describe, expect, it } from "vitest";
import {
  FX_LITE_MAX_CORES,
  FX_LITE_MAX_MEMORY_GB,
  fxLiteInitScript,
  isLowEndDevice,
} from "../../src/lib/fx-lite";

describe("isLowEndDevice", () => {
  it("con poca memoria o pocos núcleos el vidrio pasa a sólido", () => {
    expect(isLowEndDevice(4, 8)).toBe(true);
    expect(isLowEndDevice(8, 2)).toBe(true);
  });

  it("en equipos de sobra, o sin datos (Safari), el vidrio queda", () => {
    expect(isLowEndDevice(8, 8)).toBe(false);
    expect(isLowEndDevice(undefined, 8)).toBe(false);
    expect(isLowEndDevice(undefined, undefined)).toBe(false);
  });

  it("los umbrales son 4 GB y 2 núcleos", () => {
    expect(FX_LITE_MAX_MEMORY_GB).toBe(4);
    expect(FX_LITE_MAX_CORES).toBe(2);
  });
});

describe("fxLiteInitScript", () => {
  function run(navigator: { deviceMemory?: number; hardwareConcurrency?: number }) {
    const classes = new Set<string>();
    const document = { documentElement: { classList: { add: (c: string) => classes.add(c) } } };
    new Function("navigator", "document", fxLiteInitScript)(navigator, document);
    return classes;
  }

  it("agrega fx-lite con los mismos umbrales que isLowEndDevice", () => {
    expect(run({ deviceMemory: 2, hardwareConcurrency: 8 }).has("fx-lite")).toBe(true);
    expect(run({ deviceMemory: 8, hardwareConcurrency: 2 }).has("fx-lite")).toBe(true);
    expect(run({ deviceMemory: 8, hardwareConcurrency: 8 }).has("fx-lite")).toBe(false);
    expect(run({}).has("fx-lite")).toBe(false);
  });
});
