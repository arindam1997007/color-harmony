export type ToastStatus = "error" | "success" | "warning" | "info";

export interface ToastInterface {
  id: string;
  message: string;
  status: ToastStatus;
  duration?: number; // in milliseconds
}

export interface ToastContextType {
  toasts: ToastInterface[];
  addToast: (message: string, status?: ToastStatus, duration?: number) => void;
  removeToast: (id: string) => void;
}
