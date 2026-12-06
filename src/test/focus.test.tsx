import { StrictMode } from "react";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({
    select,
  }: {
    select: (s: { location: { pathname: string; hash: string } }) => string;
  }) => select({ location: { pathname: "/", hash: "" } }),
  useRouter: () => ({ history: { push } }),
}));

import { SiteHeader } from "@/components/site/shell";

afterEach(cleanup);

describe("foco del botón del menú", () => {
  it("no toma el foco al cargar la página (modo estricto de React, como en dev)", () => {
    render(
      <StrictMode>
        <SiteHeader />
      </StrictMode>,
    );
    expect(document.activeElement).toBe(document.body);
  });

  it("al cerrar el menú, el foco vuelve al botón que lo abrió", () => {
    const { getByLabelText } = render(
      <StrictMode>
        <SiteHeader />
      </StrictMode>,
    );
    const toggle = getByLabelText("Abrir menú");
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.activeElement).toBe(toggle);
  });
});
