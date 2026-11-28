import { useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { instagram } from "@/lib/site-data";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const nav = [
    { href: "/", label: "Inicio" },
    { href: "/servicios", label: "Servicios" },
    { href: "/trabajos", label: "Trabajos" },
  ];
  return (
    <>
      <header className="site-header">
        <a href="/" className="brand-mark" aria-label="DISAINER, inicio">
          D<span>.</span>
        </a>
        <nav aria-label="Navegación principal" className="desktop-nav">
          {nav.map((link) => (
            <a
              className="nav-link"
              key={link.href}
              href={link.href}
              aria-current={
                path === link.href || (link.label === "Servicios" && path.startsWith("/servicios"))
                  ? "page"
                  : undefined
              }
            >
              {link.label}
            </a>
          ))}
          <a
            href="/contacto"
            className="nav-contact"
            aria-current={path === "/contacto" ? "page" : undefined}
          >
            Hablemos <ArrowUpRight size={15} />
          </a>
        </nav>
        <Button
          className="mobile-menu"
          variant="ghost"
          size="icon"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </header>
      <noscript>
        <nav className="mobile-nav" aria-label="Navegación sin JavaScript">
          <a href="/servicios">Servicios</a>
          <a href="/trabajos">Trabajos</a>
          <a href="/contacto">Contacto</a>
        </nav>
      </noscript>
      {open && (
        <nav className="mobile-nav" id="mobile-navigation" aria-label="Navegación móvil">
          {nav.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="/contacto">Hablemos ↗</a>
        </nav>
      )}
    </>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <a href="/" className="brand-mark" aria-label="DISAINER, inicio">
        D<span>.</span>
      </a>
      <p>© DISAINER · Agustín González Lartigue</p>
      <div className="footer-links">
        <a href={instagram} target="_blank" rel="noopener noreferrer">
          Instagram ↗
        </a>
        <a href="/contacto">Contacto ↗</a>
        <span>Zárate, Buenos Aires, AR</span>
      </div>
    </footer>
  );
}
