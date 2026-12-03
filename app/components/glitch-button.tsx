"use client";

import type { ComponentProps } from "react";
import styles from "./glitch-button.module.css";

type GlitchButtonProps = Omit<ComponentProps<"button">, "children"> & {
  label?: string;
};

export default function GlitchButton({
  label = "GLITCH",
  className,
  type = "button",
  ...props
}: GlitchButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${styles.button} ${className ?? ""}`.trim()}
    >
      <span className={styles.label}>
        <span>{label}</span>
        <span className={styles.topSlice} aria-hidden="true">{label}</span>
        <span className={styles.bottomSlice} aria-hidden="true">{label}</span>
      </span>
    </button>
  );
}
