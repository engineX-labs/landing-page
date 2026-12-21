import { describe, expect, it } from "vitest";
import {
  benefits,
  benefitsTitle,
  closing,
  demoQuestions,
  faqs,
  heroLead,
  heroQuestions,
  heroTitleText,
  howItWorks,
  networks,
  networksTitle,
  pageDescription,
  scenes,
  trial,
  trialLength,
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

  it("describe el producto: siete escenas con claves únicas, cuatro pasos y solo Instagram y TikTok", () => {
    expect(new Set(scenes.map((s) => s.key)).size).toBe(7);
    expect(howItWorks).toHaveLength(4);
    expect(benefits).toHaveLength(3);
    expect([...networks]).toEqual(["Instagram", "TikTok"]);
    expect(networksTitle).toBe("Funciona con tu Instagram y tu TikTok");
  });

  it("Facebook no se nombra: solo es el login de Instagram", () => {
    const text = JSON.stringify({
      scenes,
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
      howItWorks,
      benefits,
      faqs,
      trial,
      pageDescription,
    });
    expect(text).not.toMatch(/LinkedIn|YouTube|MCP|ChatGPT|Claude|bandeja|automatizacion/i);
  });

  it("no publica precios ni cifras de uso inventadas", () => {
    const text = JSON.stringify({ faqs, trial, scenes });
    expect(text).not.toMatch(/US\$|USD|\$\s?\d|\d+\s?%|\d+\.\d{3}\s+(empresas|clientes)/i);
  });

  it("la prueba es de 14 días con todas las funciones, y sale de una sola constante", () => {
    expect(trialLength).toBe("14 días");
    expect(trial.title).toBe(`Probalo ${trialLength} sin costo`);
    expect(trial.points).toContain(`Prueba gratuita de ${trialLength}`);
    expect(trial.points).toContain("Todas las funciones incluidas");
    const answer = faqs.find((f) => f.question === "¿Hay prueba gratuita?")?.answer;
    expect(answer).toContain(trialLength);
  });

  it("lo que te ahorrás: tiempo, orden y proceso", () => {
    expect(benefits.map((b) => b.key)).toEqual(["time", "order", "process"]);
    expect(benefitsTitle).toBe("Lo que te ahorrás cada semana");
  });

  it("ya no dice que solo lee métricas: también programa y publica lo que vos decidís", () => {
    const text = JSON.stringify({ scenes, howItWorks, benefits, faqs, trial, closing, heroLead });
    expect(text).not.toMatch(/solo leemos|solo se leen/i);
  });

  it("el copy no usa tuteo", () => {
    const text = JSON.stringify({ faqs, scenes, howItWorks, benefits, trial });
    expect(text).not.toMatch(/\b(tienes|puedes|quieres|tu equipo puede)\b/i);
  });
});
