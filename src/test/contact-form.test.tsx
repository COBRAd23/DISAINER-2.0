import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/site/contact-form";
import { ContactPage } from "@/components/site/contact-page";
import type { ContactData, SendResult } from "@/lib/contact";

afterEach(cleanup);

function chooseTopic(container: HTMLElement, label: string) {
  const button = container.querySelector<HTMLElement>('[name="topic"]');
  if (!button) throw new Error("no hay desplegable de consulta");
  fireEvent.click(button);
  const option = Array.from(container.querySelectorAll<HTMLElement>('[role="option"]')).find(
    (o) => o.textContent === label,
  );
  if (!option) throw new Error(`no hay opción ${label}`);
  fireEvent.click(option);
}

function fill(container: HTMLElement, data: Partial<ContactData>) {
  for (const [name, value] of Object.entries(data)) {
    if (name === "topic") {
      if (value) chooseTopic(container, value);
      continue;
    }
    const el = container.querySelector<HTMLInputElement>(`[name="${name}"]`);
    if (!el) throw new Error(`no hay campo ${name}`);
    fireEvent.change(el, { target: { value: value ?? "" } });
  }
}

const good: Partial<ContactData> = {
  name: "Ana Pérez",
  email: "ana@ejemplo.com",
  topic: "Diseño web",
  message: "Necesito un sitio para mi negocio, ¿hablamos?",
};

describe("formulario de contacto", () => {
  it("tiene los cuatro campos con su etiqueta y un campo trampa oculto", () => {
    const { container, getByLabelText } = render(<ContactForm send={vi.fn()} />);
    for (const label of ["Nombre", "Email", "Consulta", "Mensaje"]) {
      expect(getByLabelText(label)).not.toBeNull();
    }
    // el desplegable propio arranca cerrado, con el texto de ayuda
    const button = getByLabelText("Consulta");
    expect(button.getAttribute("role")).toBe("combobox");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent).toContain("Elegí una opción");
    expect(container.querySelector('[role="listbox"]')).toBeNull();
    fireEvent.click(button);
    const options = Array.from(container.querySelectorAll('[role="option"]')).map(
      (o) => o.textContent,
    );
    expect(options).toEqual([
      "Diseño gráfico",
      "Branding",
      "Diseño web",
      "Redes sociales",
      "UX/UI",
      "Otra consulta",
    ]);
    const trap = container.querySelector(".hp");
    expect(trap?.getAttribute("aria-hidden")).toBe("true");
    expect(trap?.querySelector("input")?.getAttribute("tabindex")).toBe("-1");
  });

  it("el desplegable se maneja con teclado y se cierra con Escape o al tocar afuera", () => {
    const { container, getByLabelText } = render(<ContactForm send={vi.fn()} />);
    const button = getByLabelText("Consulta");
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(button, { key: "ArrowDown" });
    fireEvent.keyDown(button, { key: "ArrowDown" });
    const active = container.querySelector('[role="option"].is-active');
    expect(active?.textContent).toBe("Diseño web");
    expect(button.getAttribute("aria-activedescendant")).toBe(active?.id);
    fireEvent.keyDown(button, { key: "Enter" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent).toContain("Diseño web");
    // Escape cierra sin cambiar lo elegido
    fireEvent.keyDown(button, { key: "ArrowDown" });
    fireEvent.keyDown(button, { key: "Escape" });
    expect(container.querySelector('[role="listbox"]')).toBeNull();
    expect(button.textContent).toContain("Diseño web");
    // tocar afuera también cierra
    fireEvent.click(button);
    expect(container.querySelector('[role="listbox"]')).not.toBeNull();
    fireEvent.pointerDown(document.body);
    expect(container.querySelector('[role="listbox"]')).toBeNull();
    // la primera letra salta a la opción que empieza así
    fireEvent.keyDown(button, { key: "ArrowDown" });
    fireEvent.keyDown(button, { key: "b" });
    expect(container.querySelector('[role="option"].is-active')?.textContent).toBe("Branding");
  });

  it("si faltan datos muestra los errores, no envía y deja el foco en el primer campo con error", () => {
    const send = vi.fn();
    const { container, getAllByRole, getByLabelText } = render(<ContactForm send={send} />);
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    expect(send).not.toHaveBeenCalled();
    expect(getAllByRole("alert").length).toBe(4);
    const name = getByLabelText("Nombre");
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(name.getAttribute("aria-describedby")).toContain("error");
    expect(document.activeElement).toBe(name);
    // al corregir un campo, su error desaparece
    fill(container, { name: "Ana" });
    expect(getByLabelText("Nombre").getAttribute("aria-invalid")).toBeNull();
  });

  it("envía los datos, muestra 'enviando' y después el agradecimiento", async () => {
    let finish: (r: SendResult) => void = () => undefined;
    const send = vi.fn(
      (_data: ContactData) =>
        new Promise<SendResult>((resolve) => {
          finish = resolve;
        }),
    );
    const { container, getByRole, getByText } = render(<ContactForm send={send} />);
    fill(container, good);
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[0]).toMatchObject(good);
    expect(getByRole("button", { name: /Enviando/ }).hasAttribute("disabled")).toBe(true);
    // un segundo envío mientras tanto no duplica el mensaje
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    expect(send).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish({ ok: true });
    });
    expect(getByText("¡Gracias! Recibí tu mensaje.")).not.toBeNull();
    expect(container.querySelector("form")).toBeNull();
  });

  it("si falla el envío avisa y ofrece WhatsApp, sin perder lo escrito", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const send = vi.fn(async (): Promise<SendResult> => ({
      ok: false,
      reason: "config",
      detail: "No encuentro la clave de prueba",
    }));
    const { container, getByLabelText } = render(<ContactForm send={send} />);
    fill(container, good);
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    await waitFor(() => expect(container.querySelector(".contact-status.is-error")).not.toBeNull());
    expect(container.querySelector(".is-error a")?.getAttribute("href")).toContain("wa.me");
    // mientras se desarrolla, el aviso explica qué pasó
    expect(container.querySelector(".contact-detail")?.textContent).toContain(
      "No encuentro la clave de prueba",
    );
    expect((getByLabelText("Mensaje") as HTMLTextAreaElement).value).toBe(good.message);
  });

  it("después de enviar se puede mandar otro mensaje", async () => {
    const send = vi.fn(async (): Promise<SendResult> => ({ ok: true }));
    const { container, getByText } = render(<ContactForm send={send} />);
    fill(container, good);
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    await waitFor(() => getByText("Enviar otro mensaje"));
    fireEvent.click(getByText("Enviar otro mensaje"));
    expect((container.querySelector('[name="name"]') as HTMLInputElement).value).toBe("");
  });
});

describe("página de contacto", () => {
  it("tiene el sector 'Directo, sin vueltas', el formulario y los canales directos", () => {
    const { container } = render(<ContactPage />);
    expect(container.querySelectorAll("h1").length).toBe(1);
    expect(container.textContent).toContain("Directo, sin vueltas");
    expect(container.querySelector("form.contact-form")).not.toBeNull();
    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs.some((h) => h?.includes("wa.me"))).toBe(true);
    expect(hrefs).toContain("/politicas/politica-de-privacidad");
  });
});
