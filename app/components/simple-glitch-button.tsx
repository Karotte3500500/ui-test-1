"use client";

import type { ComponentProps } from "react";
import styles from "./simple-glitch-button.module.css";

// 通常の button 属性も受け取れるので、デモ以外でも onClick や disabled を渡せます。
type SimpleGlitchButtonProps = Omit<ComponentProps<"button">, "children"> & {
  label?: string;
};

export default function SimpleGlitchButton({
  label = "GLITCH",
  className,
  type = "button",
  ...props
}: SimpleGlitchButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${styles.button} ${className ?? ""}`.trim()}
    >
      <span className={styles.label}>
        <span>{label}</span>
        {/* 同じ文字の一部だけをずらしてグリッチを作ります。読み上げでは重複させません。 */}
        <span className={styles.glitch} aria-hidden="true">
          {label}
        </span>
      </span>
    </button>
  );
}
