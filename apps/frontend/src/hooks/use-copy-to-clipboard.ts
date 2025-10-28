import { useCallback, useRef, useState } from "react";

export const useCopyToClipboard = (resetDelayMs = 2000) => {
  const [isCopied, setIsCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const clearTimeoutRef = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const copy = useCallback(
    async (value: string) => {
      if (!value) {
        return;
      }

      try {
        await navigator.clipboard.writeText(value);
        setIsCopied(true);
        clearTimeoutRef();
        timeoutRef.current = window.setTimeout(() => {
          setIsCopied(false);
          timeoutRef.current = null;
        }, resetDelayMs);
      } catch (error) {
        console.error("Failed to copy to clipboard", error);
      }
    },
    [clearTimeoutRef, resetDelayMs]
  );

  const reset = useCallback(() => {
    clearTimeoutRef();
    setIsCopied(false);
  }, [clearTimeoutRef]);

  return { copy, isCopied, reset };
};
