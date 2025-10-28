import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/http";
import { useCreateShortUrl } from "@/hooks/use-create-short-url";
import type { ShortUrl } from "@/types/url";

const createInitialState = () => ({
  longUrl: "",
  customAlias: "",
  expiryDays: "",
});

type CreateShortUrlFormState = ReturnType<typeof createInitialState>;

type CreateShortUrlFormProps = {
  onSuccess: (result: ShortUrl) => void;
  onReset?: () => void;
};

export const CreateShortUrlForm = ({
  onSuccess,
  onReset,
}: CreateShortUrlFormProps) => {
  const [formState, setFormState] =
    useState<CreateShortUrlFormState>(createInitialState);
  const mutation = useCreateShortUrl();

  useEffect(() => {
    if (mutation.isSuccess && mutation.data) {
      onSuccess(mutation.data);
    }
  }, [mutation.isSuccess, mutation.data, onSuccess]);

  const canSubmit = useMemo(
    () => formState.longUrl.trim().length > 0,
    [formState.longUrl]
  );

  const errorMessage = useMemo(() => {
    if (!mutation.error) {
      return null;
    }

    if (mutation.error instanceof ApiError) {
      return mutation.error.message;
    }

    return "Unexpected error while creating short URL";
  }, [mutation.error]);

  const handleChange = useCallback(
    <Key extends keyof CreateShortUrlFormState>(key: Key, value: string) => {
      setFormState((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!canSubmit) {
        return;
      }

      const trimmedExpiry = formState.expiryDays.trim();
      const parsedExpiryDays =
        trimmedExpiry.length > 0
          ? Number.parseInt(trimmedExpiry, 10)
          : undefined;

      const payload = {
        longUrl: formState.longUrl.trim(),
        customAlias: formState.customAlias.trim() || undefined,
        expiryInDays:
          parsedExpiryDays !== undefined && Number.isFinite(parsedExpiryDays)
            ? parsedExpiryDays
            : undefined,
      };

      mutation.mutate(payload);
    },
    [canSubmit, formState, mutation]
  );

  const handleReset = useCallback(() => {
    setFormState(createInitialState());
    mutation.reset();
    onReset?.();
  }, [mutation, onReset]);

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="long-url">Destination URL</Label>
        <Input
          id="long-url"
          type="url"
          placeholder="https://example.com/landing-page"
          value={formState.longUrl}
          onChange={(event) => handleChange("longUrl", event.target.value)}
          required
          autoComplete="off"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="custom-alias">Custom alias</Label>
          <Input
            id="custom-alias"
            placeholder="my-campaign"
            value={formState.customAlias}
            spellCheck={false}
            onChange={(event) =>
              handleChange("customAlias", event.target.value)
            }
          />
          <p className="text-xs text-muted-foreground">
            Use letters, numbers, dashes, or underscores. Leave blank for an
            auto-generated code.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="expiry-days">Expires in (days)</Label>
          <Input
            id="expiry-days"
            type="number"
            min={1}
            max={365}
            placeholder="30"
            value={formState.expiryDays}
            onChange={(event) => handleChange("expiryDays", event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Optional. Defaults to no expiration.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!canSubmit || mutation.isPending}>
          {mutation.isPending ? (
            <>
              <RotateCw className="mr-2 h-4 w-4 animate-spin" />
              Generating
            </>
          ) : (
            "Create short link"
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={mutation.isPending}
          onClick={handleReset}
        >
          Reset form
        </Button>
      </div>
    </form>
  );
};
