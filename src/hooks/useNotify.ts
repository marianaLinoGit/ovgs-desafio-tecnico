"use client";

import { useCallback } from "react";
import { getErrorMessage } from "@/lib/api/client";
import { useAppDispatch } from "@/store/hooks";
import { showMessage } from "@/store/slices/uiSlice";

export function useNotify() {
  const dispatch = useAppDispatch();

  const notifySuccess = useCallback(
    (message: string) => dispatch(showMessage({ message, type: "success" })),
    [dispatch],
  );

  const notifyError = useCallback(
    (error: unknown) =>
      dispatch(showMessage({ message: getErrorMessage(error), type: "error" })),
    [dispatch],
  );

  return { notifySuccess, notifyError };
}
