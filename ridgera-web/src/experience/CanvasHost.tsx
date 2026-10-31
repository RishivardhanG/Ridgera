"use client";

import React, { useState, useEffect } from "react";
import SceneCanvas from "./canvas/SceneCanvas";

export function CanvasHost() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <SceneCanvas />;
}
