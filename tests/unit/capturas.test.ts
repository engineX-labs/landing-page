// Las escenas del producto muestran capturas reales de la app: tienen que existir y ser JPEG.
// Si falta alguna, se regeneran con `npm run capturas`.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CAPTURED_SCENES, scenes } from "../../src/lib/social-engine-content";

const DIR = path.resolve("src/assets/capturas");

describe("escenas del producto", () => {
  it("son siete, en el orden aprobado", () => {
    expect(scenes.map((s) => s.key)).toEqual([
      "conectar",
      "calendario",
      "fidel",
      "detalle",
      "ideas",
      "programar",
      "informe",
    ]);
  });

  it("las seis primeras llevan captura y el informe no", () => {
    expect([...CAPTURED_SCENES]).toEqual(scenes.slice(0, 6).map((s) => s.key));
    expect(scenes.find((s) => s.key === "informe")?.alt).toBeUndefined();
  });

  for (const key of CAPTURED_SCENES) {
    it(`«${key}» tiene captura de escritorio y de celular en JPEG, con texto alternativo`, () => {
      for (const device of ["escritorio", "celular"]) {
        const bytes = readFileSync(path.join(DIR, `${device}-${key}.jpg`));
        expect([...bytes.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
      }
      expect(scenes.find((s) => s.key === key)?.alt?.trim()).toBeTruthy();
    });
  }
});
