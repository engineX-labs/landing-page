import { describe, expect, it } from "vitest";
import { connectorOffset, currentSection } from "../../src/lib/social-engine-ui";

describe("connectorOffset", () => {
  const viewport = 800;
  const height = 200;

  it("está sin dibujar (1) mientras el conector está abajo, fuera de pantalla", () => {
    expect(connectorOffset({ top: 900, height, viewport })).toBe(1);
  });

  it("está completo (0) cuando ya pasó la mitad de la pantalla", () => {
    expect(connectorOffset({ top: -400, height, viewport })).toBe(0);
  });

  it("avanza de forma continua y nunca retrocede mientras se scrollea hacia abajo", () => {
    const offsets = [700, 600, 500, 400, 300, 200].map((top) =>
      connectorOffset({ top, height, viewport }),
    );
    expect(offsets.every((value) => value >= 0 && value <= 1)).toBe(true);
    for (let i = 1; i < offsets.length; i++) expect(offsets[i]).toBeLessThan(offsets[i - 1]);
  });

  it("con movimiento reducido se muestra entero", () => {
    expect(connectorOffset({ top: 900, height, viewport, reducedMotion: true })).toBe(0);
  });
});

describe("currentSection", () => {
  it("es la última sección cuyo borde superior ya pasó la línea", () => {
    expect(currentSection([-900, -200, 300, 1200], 422)).toBe(2);
  });

  it("antes de la primera sección no hay ninguna (-1)", () => {
    expect(currentSection([500, 1500], 422)).toBe(-1);
  });

  it("después de la última, sigue la última aunque haya contenido no listado debajo", () => {
    expect(currentSection([-5000, -3000, -800], 422)).toBe(2);
  });

  it("una sección justo en la línea cuenta como pasada", () => {
    expect(currentSection([-100, 422], 422)).toBe(1);
  });
});
