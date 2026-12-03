"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./morph-window.module.css";

type MorphWindowProps = {
  buttonLabel?: string;
  children?: ReactNode;
};

export default function MorphWindow({
  buttonLabel = "こんにちは",
  children,
}: MorphWindowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function closeWindow() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div className={styles.root}>
      <div className={`${styles.shell} ${isOpen ? styles.open : ""}`}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.trigger}
          onClick={() => setIsOpen(true)}
          aria-label={`${buttonLabel}のウィンドウを開く`}
          aria-expanded={isOpen}
          aria-controls={panelId}
          inert={isOpen}
        >
          <span>{buttonLabel}</span>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
          >
            <path
              d="M4 9h10m-4-4 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <section
          id={panelId}
          className={styles.panel}
          role="region"
          aria-label={`${buttonLabel}のウィンドウ`}
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
          <div className={styles.titlebar}>
            <div className={styles.windowDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <button
              ref={closeRef}
              type="button"
              className={styles.close}
              onClick={closeWindow}
              aria-label="ウィンドウを閉じる"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
              >
                <path
                  d="M4.5 4.5 13.5 13.5m0-9-9 9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
          <div className={styles.content}>
            {children ?? <p className={styles.defaultMessage}>こんにちは</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
