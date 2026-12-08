import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { SiteHeader, SiteFooter } from "@/components/site/shell";
import { loaderHeadScript, SiteLoader } from "@/components/site/loader";
import { inkThemeHeadScript } from "@/components/site/contact-page";
import { useCopy } from "@/lib/copy";
import { langFromPath, LangProvider, localizePath, useLang } from "@/lib/i18n";

const buttonFill =
  "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";

function NotFoundComponent() {
  const t = useCopy();
  const lang = useLang();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t.notFound.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.notFound.text}</p>
        <div className="mt-6">
          <a href={localizePath("/", lang)} className={buttonFill}>
            {t.notFound.back}
          </a>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const t = useCopy();
  const lang = useLang();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t.error.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.error.text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className={buttonFill}
          >
            {t.error.retry}
          </button>
          <a
            href={localizePath("/", lang)}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t.error.back}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Cada ruta de contenido, incluida /, define su propio head() con pageHead().
    // Nunca agregar og:image ni twitter:image acá: las páginas sin el suyo heredarían esa imagen.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { property: "og:site_name", content: "DISAINER" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // El idioma sale de la dirección: /en/... es inglés, el resto español.
  const lang = langFromPath(useRouterState({ select: (state) => state.location.pathname }));
  return (
    // suppressHydrationWarning: los scripts del <head> (pantalla de carga y Contacto en negativo) le
    // agregan clases a <html> antes de que React lo tome, y eso no es un error.
    <html lang={lang === "en" ? "en" : "es-AR"} suppressHydrationWarning>
      <head>
        {/* Va primero: decide si se muestra la pantalla de carga antes de que se pinte nada. */}
        <script dangerouslySetInnerHTML={{ __html: loaderHeadScript }} />
        {/* Contacto va en negativo desde el primer cuadro (ver "theme-ink" en styles.css) */}
        <script dangerouslySetInnerHTML={{ __html: inkThemeHeadScript }} />
        <HeadContent />
      </head>
      <body>
        <LangProvider value={lang}>{children}</LangProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Obligatorio: acá se renderizan las rutas hijas. Sin <Outlet /> se rompen todas. */}
      <SiteLoader />
      <div className="site-wrap">
        <SiteHeader />
        <Outlet />
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}
