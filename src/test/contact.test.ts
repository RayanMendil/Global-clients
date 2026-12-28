import { describe, expect, it } from "vitest";

import { mailtoUrl, telUrl, whatsappUrl } from "@/data/contact";

describe("enlaces de contacto", () => {
  it("abre WhatsApp con el mensaje escrito cuando el teléfono lleva prefijo de país", () => {
    expect(whatsappUrl("+34 910 000 000", "Hola, equipo")).toBe(
      "https://wa.me/34910000000?text=Hola%2C%20equipo",
    );
  });

  it("no ofrece WhatsApp si el teléfono no lleva prefijo de país", () => {
    expect(whatsappUrl("910 000 000", "Hola")).toBeNull();
  });

  it("prepara la llamada con el teléfono publicado", () => {
    expect(telUrl("+34 910 000 000")).toBe("tel:+34910000000");
  });

  it("solo abre el correo con una dirección válida", () => {
    expect(mailtoUrl("no-es-correo", "Asunto", "Texto")).toBeNull();
    expect(mailtoUrl("info@example.com", "Propuesta", "Hola\nequipo")).toBe(
      "mailto:info@example.com?subject=Propuesta&body=Hola%0Aequipo",
    );
  });
});
