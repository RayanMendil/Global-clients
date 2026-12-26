import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { LogoMark } from "@/components/logo";
import { SignInButtons } from "@/components/sign-in-buttons";
import { useAuth } from "@/state/auth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Inicia sesión en GLOBAL CLIENTS para buscar empresas reales y guardar tus favoritas.",
      },
      { property: "og:title", content: "Iniciar sesión — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Accede para buscar empresas reales y guardar tus favoritas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) void navigate({ to: "/", replace: true });
  }, [user, navigate]);

  return (
    <div className="globe-backdrop flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4 lg:min-h-dvh">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-panel sm:p-8">
        <LogoMark className="size-11" />
        <h1 className="mt-5 text-2xl font-bold text-foreground">Inicia sesión</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Con tu cuenta puedes buscar empresas reales y guardar tus favoritas. Si aún no tienes
          cuenta, se crea al entrar por primera vez.
        </p>
        <div className="mt-6">
          <SignInButtons onSignedIn={() => void navigate({ to: "/", replace: true })} />
        </div>
      </div>
    </div>
  );
}
