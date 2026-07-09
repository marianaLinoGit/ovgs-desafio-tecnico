"use client";

import { Alert } from "@/components/ui/Alert";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearMessage } from "@/store/slices/uiSlice";

export function GlobalMessage() {
  const dispatch = useAppDispatch();
  const message = useAppSelector((state) => state.ui.globalMessage);
  const type = useAppSelector((state) => state.ui.globalMessageType);

  if (!message) return null;

  return (
    <div className="mb-4">
      <Alert
        variant={type === "error" ? "error" : type === "success" ? "success" : "info"}
        onClose={() => dispatch(clearMessage())}
      >
        {message}
      </Alert>
    </div>
  );
}
