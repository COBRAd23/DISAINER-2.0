import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { TopicSelect } from "@/components/site/topic-select";
import {
  contactTopics,
  isDev,
  sendContact,
  validateContact,
  type ContactData,
  type ContactErrors,
  type ContactField,
  type SendResult,
} from "@/lib/contact";
import { whatsapp } from "@/lib/site-data";

type Status = "idle" | "sending" | "sent" | "error";

const empty: ContactData = { name: "", email: "", topic: "", message: "", website: "" };
const order: ContactField[] = ["name", "email", "topic", "message"];

export function ContactForm({
  send = sendContact,
}: {
  /** Función de envío (se puede reemplazar en las pruebas). */
  send?: (data: ContactData, options?: { startedAt?: number }) => Promise<SendResult>;
}) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(Date.now());
  const [values, setValues] = useState<ContactData>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [detail, setDetail] = useState("");

  const id = (field: string) => `${uid}-${field}`;
  const set = (field: keyof ContactData, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field as ContactField]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const found = validateContact(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = order.find((field) => found[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    const result = await send(values, { startedAt: startedAt.current });
    if (result.ok) {
      setStatus("sent");
      setValues(empty);
      setErrors({});
    } else if (result.reason === "invalid" && result.errors) {
      setErrors(result.errors);
      setStatus("idle");
    } else {
      console.error("[contacto] no se pudo enviar el mensaje:", result.reason, result.detail ?? "");
      setDetail(result.detail ?? "");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-status is-ok" role="status">
        <h3>¡Gracias! Recibí tu mensaje.</h3>
        <p>Te respondo por email a la brevedad. Si es urgente, escribime por WhatsApp.</p>
        <div className="contact-status-actions">
          <a className="inline-link" href={whatsapp} target="_blank" rel="noopener noreferrer">
            Escribir por WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="inline-link"
            onClick={() => {
              startedAt.current = Date.now();
              setStatus("idle");
            }}
          >
            Enviar otro mensaje
          </button>
        </div>
      </div>
    );
  }

  type ControlProps = {
    id: string;
    name: ContactField;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string | undefined;
  };
  const field = (
    name: ContactField,
    label: string,
    control: (props: ControlProps) => React.ReactNode,
  ) => {
    const error = errors[name];
    const props = {
      id: id(name),
      name,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id(name)}-error` : undefined,
    };
    return (
      <div className="field">
        <label htmlFor={id(name)}>{label}</label>
        {control(props)}
        {error && (
          <p className="field-error" id={`${id(name)}-error`} role="alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <form className="contact-form" ref={formRef} onSubmit={onSubmit} noValidate>
      {field("name", "Nombre", (props) => (
        <input
          {...props}
          type="text"
          autoComplete="name"
          maxLength={80}
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
        />
      ))}
      {field("email", "Email", (props) => (
        <input
          {...props}
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={120}
          value={values.email}
          onChange={(event) => set("email", event.target.value)}
        />
      ))}
      {field("topic", "Consulta", (props) => (
        <TopicSelect
          id={props.id}
          name="topic"
          value={values.topic}
          options={contactTopics}
          placeholder="Elegí una opción"
          onChange={(topic) => set("topic", topic)}
          invalid={Boolean(errors.topic)}
          describedBy={props["aria-describedby"]}
        />
      ))}
      {field("message", "Mensaje", (props) => (
        <textarea
          {...props}
          rows={5}
          maxLength={4000}
          value={values.message}
          onChange={(event) => set("message", event.target.value)}
        />
      ))}

      {/* Campo trampa para bots: las personas no lo ven ni lo completan. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor={id("website")}>No completar</label>
        <input
          id={id("website")}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => set("website", event.target.value)}
        />
      </div>

      {status === "error" && (
        <div className="contact-status is-error" role="alert">
          <p>
            No pude enviar el mensaje. Probá de nuevo en un rato o escribime directo por{" "}
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            .
          </p>
          {isDev && detail && <p className="contact-detail">Solo en desarrollo: {detail}</p>}
        </div>
      )}

      <button type="submit" className="contact-submit" disabled={status === "sending"}>
        {status === "sending" ? "Enviando…" : "Enviar mensaje"}
        <ArrowUpRight size={18} aria-hidden="true" />
      </button>
      <p className="contact-note">
        Tus datos se usan solo para responderte. Más en la{" "}
        <a href="/politicas/politica-de-privacidad">Política de Privacidad</a>.
      </p>
    </form>
  );
}
