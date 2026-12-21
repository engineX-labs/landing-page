import { describe, expect, it } from "vitest";
import {
  benefits,
  demoQuestions,
  faqs,
  heroLead,
  heroQuestions,
  heroTitleText,
  howItWorks,
  modules,
  networks,
  networksTitle,
  pageDescription,
  scenes,
  trial,
} from "../../src/lib/social-engine-content";

describe("contenido de Social Engine", () => {
  it("el título para lectores de pantalla lista los cuatro verbos, solo el primero con mayúscula", () => {
    expect(heroTitleText).toBe("Entendé, compará, decidí y mejorá lo que funciona en tus redes");
  });

  it("los chips del hero llevan cada uno a una escena del producto", () => {
    const keys = scenes.map((scene) => `#escena-${scene.key}`);
    expect(heroQuestions).toHaveLength(4);
    for (const chip of heroQuestions) expect(keys).toContain(chip.href);
    expect(heroQuestions.map((chip) => chip.href)).toEqual([
      "#escena-detalle",
      "#escena-fidel",
      "#escena-ideas",
      "#escena-programar",
    ]);
  });

  it("el chat de demostración arranca con la primera pregunta del diseño", () => {
    expect(demoQuestions[0]).toBe("¿Qué día me conviene publicar?");
    expect(demoQuestions).toHaveLength(3);
  });

  it("describe el producto: cuatro módulos con claves únicas, cuatro pasos y solo Instagram y TikTok", () => {
    expect(modules.map((m) => m.key)).toEqual(["connect", "report", "chat", "ideas"]);
    expect(howItWorks).toHaveLength(4);
    expect(benefits).toHaveLength(3);
    expect([...networks]).toEqual(["Instagram", "TikTok"]);
    expect(networksTitle).toBe("Funciona con tu Instagram y tu TikTok");
  });

  it("Facebook no se nombra: solo es el login de Instagram", () => {
    const text = JSON.stringify({
      scenes,
      modules,
      howItWorks,
      benefits,
      faqs,
      trial,
      heroLead,
      pageDescription,
    });
    expect(text).not.toMatch(/Facebook/i);
  });

  it("no promete lo que no existe: bandeja, automatizaciones ni otras redes", () => {
    const text = JSON.stringify({
      scenes,
      modules,
      howItWorks,
      benefits,
      faqs,
      trial,
      pageDescription,
    });
    expect(text).not.toMatch(/LinkedIn|YouTube|MCP|ChatGPT|Claude|bandeja|automatizacion/i);
  });

  it("no publica precios ni cifras de uso inventadas; la prueba es de 7 días", () => {
    const text = JSON.stringify({ faqs, trial, modules });
    expect(text).not.toMatch(/US\$|USD|\$\s?\d|\d+\s?%|\d+\.\d{3}\s+(empresas|clientes)/i);
    expect(trial.points).toContain("Prueba gratuita de 7 días");
    expect(faqs.some((f) => f.question === "¿Hay prueba gratuita?")).toBe(true);
  });

  it("el copy no usa tuteo", () => {
    const text = JSON.stringify({ faqs, modules, howItWorks, benefits, trial });
    expect(text).not.toMatch(/\b(tienes|puedes|quieres|tu equipo puede)\b/i);
  });
});
