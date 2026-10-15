"use client";

import React, { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

const SceneCanvas = dynamic(() => import("./canvas/SceneCanvas"), {
  ssr: false,
});

function subscribe() {
  return () => {};
}

function getClientSnapshot() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function getServerSnapshot() {
  return false;
}

export function CanvasHost() {
  const isWebGLReady = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  if (!isWebGLReady) {
    return null;
  }

  return <SceneCanvas />;
}
