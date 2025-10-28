import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { RotateCw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUrlStats } from "@/hooks/use-url-stats";
import { ApiError } from "@/lib/http";
import { UrlStatsCard } from "@/features/url-shortener/components/url-stats-card";

const sanitizeSegment = (segment: string) => {
  const withoutQuery = segment.split(/[?#]/)[0];
  try {
    return decodeURIComponent(withoutQuery);
  } catch {
    return withoutQuery;
  }
};

const extractShortCode = (input: string) => {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsedUrl = new URL(trimmed);
    const segments = parsedUrl.pathname.split("/").filter(Boolean);
    const lastSegment = segments.at(-1);
    return lastSegment ? sanitizeSegment(lastSegment) : null;
  } catch {
    const segments = trimmed.split("/").filter(Boolean);
    const candidate = segments.at(-1) ?? trimmed;
    const sanitized = sanitizeSegment(candidate);
    return sanitized.length > 0 ? sanitized : null;
  }
};

type AnalyticsLookupCardProps = {
  initialCode?: string | null;
};

export const AnalyticsLookupCard = ({
  initialCode = null,
}: AnalyticsLookupCardProps) => {
  const [codeInput, setCodeInput] = useState("");
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const lastInitialCodeRef = useRef<string | null>(null);

  const { data, error, isFetching, isSuccess, isError } = useUrlStats(
    submittedCode,
    {
      enabled: Boolean(submittedCode),
    }
  );

  useEffect(() => {
    if (!initialCode) {
      lastInitialCodeRef.current = null;
      return;
    }

    if (lastInitialCodeRef.current === initialCode) {
      return;
    }

    lastInitialCodeRef.current = initialCode;
    setCodeInput(initialCode);
    setSubmittedCode(initialCode);
    setInputError(null);
  }, [initialCode]);

  const fetchErrorMessage = useMemo(() => {
    if (!error) {
      return null;
    }

    if (error instanceof ApiError) {
      if (error.status === 404) {
        return "We couldn't find analytics for that short code.";
      }
      return error.message;
    }

    return error.message ?? "Failed to load analytics.";
  }, [error]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const extractedCode = extractShortCode(codeInput);
      if (!extractedCode) {
        setInputError("Enter a valid short code or tiny-url link.");
        setSubmittedCode(null);
        return;
      }

      setInputError(null);
      setSubmittedCode(extractedCode);
    },
    [codeInput]
  );

  const handleReset = useCallback(() => {
    setCodeInput("");
    setSubmittedCode(null);
    setInputError(null);
  }, []);

  const isSubmitDisabled = codeInput.trim().length === 0 || isFetching;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>View analytics for an existing link</CardTitle>
          <CardDescription>
            Paste a tiny-url link or short code to load its latest performance
            metrics.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="analytics-code">Short code or short link</Label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  id="analytics-code"
                  value={codeInput}
                  onChange={(event) => setCodeInput(event.target.value)}
                  placeholder="https://tiny.url/your-code"
                  autoComplete="off"
                />
                <Button type="submit" disabled={isSubmitDisabled}>
                  {isFetching ? (
                    <>
                      <RotateCw className="mr-2 h-4 w-4 animate-spin" />
                      Loading
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      View analytics
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleReset}
                  disabled={isFetching}
                >
                  Clear
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                You can paste an entire short URL or just the code segment.
              </p>
            </div>

            {inputError ? (
              <div className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {inputError}
              </div>
            ) : null}

            {fetchErrorMessage && isError ? (
              <div className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {fetchErrorMessage}
              </div>
            ) : null}

            {isSuccess && submittedCode ? (
              <p className="text-xs text-muted-foreground">
                Showing analytics for{" "}
                <code className="font-mono">{submittedCode}</code>
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      {data ? <UrlStatsCard data={data} isLoading={isFetching} /> : null}
    </div>
  );
};
