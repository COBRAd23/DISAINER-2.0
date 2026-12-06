/// <reference types="vite/client" />
import { services } from "@/lib/site-data";

// Formulario de contacto: validación y envío. El envío usa Web3Forms (web3forms.com), un servicio que
// recibe el mensaje y lo entrega a tu correo. La clave de acceso es pública por diseño y se guarda en
// la variable VITE_WEB3FORMS_KEY (ver .env.example). Para cambiar de servicio, solo hay que tocar
// sendContact().

// Una opción por servicio (salen de site-data, así no se desfasan) y una abierta para todo lo demás.
export const contactTopics: readonly string[] = [
  ...services.map((service) => service.name),
  "Otra consulta",
];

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

export function validateContact(data: ContactData): ContactErrors {
  const errors: ContactErrors = {};
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();
  if (name.length < 2) errors.name = "Decime tu nombre.";
  else if (name.length > 80) errors.name = "El nombre es demasiado largo.";
  if (!email) errors.email = "Necesito tu email para poder responderte.";
  else if (!emailPattern.test(email) || email.length > 120)
    errors.email = "Ese email no parece válido.";
  if (!(contactTopics as readonly string[]).includes(data.topic))
    errors.topic = "Elegí un tipo de consulta.";
  if (message.length < 10) errors.message = "Contame un poco más (al menos unas palabras).";
  else if (message.length > 4000) errors.message = "El mensaje es demasiado largo.";
  return errors;
}

type SendOptions = {
  accessKey?: string;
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
  const errors = validateContact(data);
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
        subject: `Consulta web · ${data.topic} · ${data.name.trim()}`,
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
