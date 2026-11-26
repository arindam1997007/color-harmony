"use client";

import React from "react";
import { useToast } from "./ToastContext";
import { cn } from "@/app/lib/cn";
import styles from "./ToastContainer.module.css";
import { DeleteIcon } from "@/app/icons/delete";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.container} aria-label="Notifications">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(styles.toastItem, styles[toast.status])}
          role="alert"
          aria-live="polite"
        >
          <span className={styles.message}>{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className={styles.closeBtn}
            aria-label="Close notification"
            type="button"
          >
            <DeleteIcon />
          </button>
        </div>
      ))}
    </div>
  );
};
