import React from "react";

interface SplitWordsProps {
  text: string;
  className?: string;
  innerClassName?: string;
}

export function SplitWords({ text, className, innerClassName }: SplitWordsProps) {
  const words = text.split(" ");

  return (
    <span className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "top",
            marginRight: i === words.length - 1 ? 0 : "0.28em",
          }}
        >
          <span
            className={innerClassName}
            style={{
              display: "inline-block",
              willChange: "transform",
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}
