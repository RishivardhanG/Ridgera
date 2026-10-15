"use client";

import React, { useState, useEffect } from "react";
import * as THREE from "three";
import { PlaceholderHand } from "./PlaceholderHand";

interface HandModelProps {
  fingertipMaterial?: THREE.Material;
}

export function HandModel({ fingertipMaterial }: HandModelProps) {
  const [usePlaceholder, setUsePlaceholder] = useState(true);

  useEffect(() => {
    fetch("/models/hand.opt.glb", { method: "HEAD" })
      .then((res) => {
        if (res.ok) {
          setUsePlaceholder(false);
        } else {
          setUsePlaceholder(true);
        }
      })
      .catch(() => {
        setUsePlaceholder(true);
      });
  }, []);

  if (usePlaceholder) {
    return <PlaceholderHand fingertipMaterial={fingertipMaterial} />;
  }

  return <PlaceholderHand fingertipMaterial={fingertipMaterial} />;
}
