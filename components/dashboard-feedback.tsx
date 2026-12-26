"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, Info, X } from "lucide-react";

export type DashboardToast = {
  message: string;
  tone?: "info" | "success" | "error";
};
const Feedback = createContext<(message: DashboardToast) => void>(() => {});

export function DashboardFeedbackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toast, setToast] = useState<DashboardToast | null>(null);
  const notify = useCallback(
    (message: DashboardToast) => setToast(message),
    [],
  );
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);
  return (
    <Feedback.Provider value={notify}>
      {children}
      {toast && (
        <div
          className={`dashboard-toast dashboard-toast-${toast.tone ?? "info"}`}
          role={toast.tone === "error" ? "alert" : "status"}
          aria-live={toast.tone === "error" ? "assertive" : "polite"}
          aria-atomic="true"
        >
          {toast.tone === "success" ? (
            <CheckCircle2 size={21} aria-hidden="true" />
          ) : (
            <Info size={21} aria-hidden="true" />
          )}
          <p>{toast.message}</p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </Feedback.Provider>
  );
}

export function useDashboardFeedback() {
  return useContext(Feedback);
}
