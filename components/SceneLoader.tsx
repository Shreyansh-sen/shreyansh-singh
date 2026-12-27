"use client";

import dynamic from "next/dynamic";

// Three.js touches `window`/WebGL on import, so the scene renders only in the browser.
// All real content stays server-rendered HTML for SEO.
const SpaceScene = dynamic(() => import("./scene/SpaceScene"), { ssr: false, loading: () => null });

export default function SceneLoader() {
  return <SpaceScene />;
}
