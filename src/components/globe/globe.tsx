import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, type RefObject } from "react";

import type { GlobeApi, GlobeFocus } from "./globe-scene";

const GlobeScene = lazy(() => import("./globe-scene"));

function GlobeFallback() {
  return (
    <div className="flex size-full items-center justify-center">
      <div className="globe-fallback aspect-square h-[58%] animate-pulse rounded-full opacity-80" />
    </div>
  );
}

export function Globe({
  focus,
  apiRef,
}: {
  focus: GlobeFocus | null;
  apiRef?: RefObject<GlobeApi | null>;
}) {
  return (
    <ClientOnly fallback={<GlobeFallback />}>
      <Suspense fallback={<GlobeFallback />}>
        <GlobeScene focus={focus} {...(apiRef ? { apiRef } : {})} />
      </Suspense>
    </ClientOnly>
  );
}

export type { GlobeApi, GlobeFocus };
