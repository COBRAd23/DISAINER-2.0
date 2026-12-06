import { describe, expect, it, vi } from "vitest";
import { contactTopics, sendContact, validateContact, type ContactData } from "@/lib/contact";

const valid: ContactData = {
  name: "  Ana Pérez ",
  email: " ana@ejemplo.com ",
  topic: "Branding",
  message: "  Hola, necesito una identidad para mi marca nueva.  ",
  website: "",
};

const okFetch = () =>
  vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));

describe("validación del formulario", () => {
  it("acepta datos correctos (aunque tengan espacios de más)", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("pide cada dato con un mensaje claro", () => {
    const errors = validateContact({ name: "", email: "", topic: "", message: "" });
    expect(Object.keys(errors).sort()).toEqual(["email", "message", "name", "topic"]);
    expect(errors.email).toContain("email");
  });

  it("rechaza emails inválidos, consultas inventadas y mensajes cortos o larguísimos", () => {
    for (const email of ["ana", "ana@", "ana@ejemplo", "a na@ejemplo.com", "@ejemplo.com"]) {
      expect(validateContact({ ...valid, email }).email).toBeTruthy();
    }
    expect(validateContact({ ...valid, topic: "Otra cosa" }).topic).toBeTruthy();
    expect(validateContact({ ...valid, message: "hola" }).message).toBeTruthy();
    expect(validateContact({ ...valid, message: "x".repeat(4001) }).message).toBeTruthy();
    expect(validateContact({ ...valid, name: "x".repeat(81) }).name).toBeTruthy();
  });

  it("las opciones de consulta cubren los servicios", () => {
    expect(contactTopics).toEqual([
      "Diseño gráfico",
      "Branding",
      "Diseño web",
      "Redes sociales",
      "UX/UI",
      "Otra consulta",
    ]);
  });
});

describe("envío del formulario", () => {
  it("manda los datos limpios al servicio y responde ok", async () => {
    const fetchImpl = okFetch();
    const result = await sendContact(valid, {
      accessKey: "clave-de-prueba",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result).toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.web3forms.com/submit");
    expect(init.method).toBe("POST");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      access_key: "clave-de-prueba",
      name: "Ana Pérez",
      email: "ana@ejemplo.com",
      consulta: "Branding",
      message: "Hola, necesito una identidad para mi marca nueva.",
    });
    expect(body.subject).toBe("Consulta web · Branding · Ana Pérez");
    // el campo trampa no viaja
    expect(body.website).toBeUndefined();
  });

  it("no envía datos inválidos", async () => {
    const fetchImpl = okFetch();
    const result = await sendContact(
      { ...valid, email: "mal" },
      { accessKey: "k", fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result.ok).toBe(false);
    expect(!result.ok && result.reason).toBe("invalid");
    expect(!result.ok && result.errors?.email).toBeTruthy();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("los bots (campo trampa o envío instantáneo) reciben 'ok' pero no se manda nada", async () => {
    const fetchImpl = okFetch();
    const opts = { accessKey: "k", fetchImpl: fetchImpl as unknown as typeof fetch };
    expect(await sendContact({ ...valid, website: "http://spam.com" }, opts)).toEqual({ ok: true });
    expect(await sendContact(valid, { ...opts, startedAt: 10_000, now: 10_500 })).toEqual({
      ok: true,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    // una persona que tardó más de 2 segundos sí se envía
    expect(await sendContact(valid, { ...opts, startedAt: 10_000, now: 20_000 })).toEqual({
      ok: true,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("avisa si falta configurar la clave y si el servicio o la red fallan", async () => {
    // Se pasa la clave vacía a propósito: así la prueba no depende de si hay un .env con la clave real.
    const noKey = await sendContact(valid, {
      accessKey: "",
      fetchImpl: okFetch() as unknown as typeof fetch,
    });
    expect(!noKey.ok && noKey.reason).toBe("config");
    expect(!noKey.ok && noKey.detail).toContain("VITE_WEB3FORMS_KEY");

    const rejected = vi.fn(
      async () => new Response(JSON.stringify({ success: false }), { status: 400 }),
    );
    const server = await sendContact(valid, {
      accessKey: "k",
      fetchImpl: rejected as unknown as typeof fetch,
    });
    expect(!server.ok && server.reason).toBe("server");
    expect(!server.ok && server.detail).toContain("400");

    const down = vi.fn(async () => {
      throw new TypeError("sin conexión");
    });
    const network = await sendContact(valid, {
      accessKey: "k",
      fetchImpl: down as unknown as typeof fetch,
    });
    expect(!network.ok && network.reason).toBe("network");
    expect(!network.ok && network.detail).toContain("sin conexión");
  });
});
