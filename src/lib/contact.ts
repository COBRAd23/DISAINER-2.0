/// <reference types="vite/client" />
import type { Lang } from "@/lib/i18n";
import { getServices } from "@/lib/localized";

// Formulario de contacto: validación y envío. El envío usa Web3Forms (web3forms.com), un servicio que
// recibe el mensaje y lo entrega a tu correo. La clave de acceso es pública por diseño y se guarda en
// la variable VITE_WEB3FORMS_KEY (ver .env.example). Para cambiar de servicio, solo hay que tocar
// sendContact().

// Una opción por servicio (salen de site-data, así no se desfasan) y una abierta para todo lo demás.
export function contactTopicsFor(lang: Lang): readonly string[] {
  return [
    ...getServices(lang).map((service) => service.name),
    lang === "en" ? "Something else" : "Otra consulta",
  ];
}

/** Las opciones en español (las de la página principal). */
export const contactTopics: readonly string[] = contactTopicsFor("es");

const messages = {
  es: {
    nameShort: "Decime tu nombre.",
    nameLong: "El nombre es demasiado largo.",
    emailMissing: "Necesito tu email para poder responderte.",
    emailBad: "Ese email no parece válido.",
    topic: "Elegí un tipo de consulta.",
    messageShort: "Contame un poco más (al menos unas palabras).",
    messageLong: "El mensaje es demasiado largo.",
  },
  en: {
    nameShort: "Tell me your name.",
    nameLong: "That name is too long.",
    emailMissing: "I need your email so I can reply.",
    emailBad: "That email doesn't look right.",
    topic: "Choose a topic.",
    messageShort: "Tell me a bit more (at least a few words).",
    messageLong: "That message is too long.",
  },
} as const;

export type ContactData = {
  name: string;
  email: string;
  topic: string;
  message: string;
  /** Campo trampa: las personas no lo ven; los bots suelen completarlo. */
  website?: string;
};

export type ContactField = "name" | "email" | "topic" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;

export type SendResult =
  | { ok: true }
  | {
      ok: false;
      reason: "invalid" | "config" | "network" | "server";
      errors?: ContactErrors;
      /** Qué pasó exactamente (se muestra solo mientras desarrollás). */
      detail?: string;
    };

/** true mientras corrés `npm run dev`: ahí el formulario explica por qué falló un envío. */
export const isDev = Boolean(import.meta.env.DEV);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(data: ContactData, lang: Lang = "es"): ContactErrors {
  const m = messages[lang];
  const errors: ContactErrors = {};
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();
  if (name.length < 2) errors.name = m.nameShort;
  else if (name.length > 80) errors.name = m.nameLong;
  if (!email) errors.email = m.emailMissing;
  else if (!emailPattern.test(email) || email.length > 120) errors.email = m.emailBad;
  if (!contactTopicsFor(lang).includes(data.topic)) errors.topic = m.topic;
  if (message.length < 10) errors.message = m.messageShort;
  else if (message.length > 4000) errors.message = m.messageLong;
  return errors;
}

type SendOptions = {
  accessKey?: string;
  /** Idioma de la página: cambia los mensajes de error y marca el asunto con (EN). */
  lang?: Lang;
  fetchImpl?: typeof fetch;
  /** Momento (ms) en que se mostró el formulario, para detectar envíos de bots demasiado rápidos. */
  startedAt?: number;
  now?: number;
};

const endpoint = "https://api.web3forms.com/submit";

export async function sendContact(
  data: ContactData,
  options: SendOptions = {},
): Promise<SendResult> {
  const lang = options.lang ?? "es";
  const errors = validateContact(data, lang);
  if (Object.keys(errors).length > 0) return { ok: false, reason: "invalid", errors };

  // Bots: campo trampa completo o envío en menos de 2 segundos. Se responde "ok" sin enviar nada.
  const now = options.now ?? Date.now();
  if (data.website?.trim() || (options.startedAt !== undefined && now - options.startedAt < 2000)) {
    return { ok: true };
  }

  const accessKey = options.accessKey ?? import.meta.env.VITE_WEB3FORMS_KEY;
  if (!accessKey) {
    return {
      ok: false,
      reason: "config",
      detail:
        "No encuentro la clave. Creá un archivo .env en la raíz del proyecto con la línea VITE_WEB3FORMS_KEY=tu-clave (sin comillas ni espacios) y reiniciá npm run dev.",
    };
  }

  const send = options.fetchImpl ?? fetch;
  try {
    const response = await send(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `Consulta web${lang === "en" ? " (EN)" : ""} · ${data.topic} · ${data.name.trim()}`,
        from_name: "Web DISAINER",
        name: data.name.trim(),
        email: data.email.trim(),
        consulta: data.topic,
        message: data.message.trim(),
      }),
    });
    const body = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;
    if (response.ok && body?.success) return { ok: true };
    return {
      ok: false,
      reason: "server",
      detail: `Web3Forms respondió ${response.status}: ${body?.message ?? "sin detalle"}`,
    };
  } catch (error) {
    return {
      ok: false,
      reason: "network",
      detail: `No pude conectarme con Web3Forms (${error instanceof Error ? error.message : "error de red"}). Puede ser la conexión o un bloqueador de anuncios.`,
    };
  }
}
