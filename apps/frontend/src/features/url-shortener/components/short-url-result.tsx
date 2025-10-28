import { ExternalLink, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import type { ShortUrl } from "@/types/url";

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

type ShortUrlResultProps = {
  data: ShortUrl;
};

export const ShortUrlResult = ({ data }: ShortUrlResultProps) => {
  const { copy, isCopied } = useCopyToClipboard();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your short link</CardTitle>
        <CardDescription>
          Share this URL or open it in a new tab to verify the redirect.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input value={data.shortUrl} readOnly className="font-mono" />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => copy(data.shortUrl)}
            >
              <Copy className="mr-2 h-4 w-4" />
              {isCopied ? "Copied" : "Copy"}
            </Button>
            <Button type="button" variant="secondary" asChild>
              <a href={data.shortUrl} target="_blank" rel="noreferrer">
                Open
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>

        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <dt className="text-xs uppercase text-muted-foreground">Created</dt>
            <dd className="text-sm font-medium">
              {dateTimeFormatter.format(new Date(data.createdAt))}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <dt className="text-xs uppercase text-muted-foreground">
              Destination
            </dt>
            <dd className="truncate text-sm font-medium" title={data.longUrl}>
              {data.longUrl}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <dt className="text-xs uppercase text-muted-foreground">Expires</dt>
            <dd className="text-sm font-medium">
              {data.expiresAt
                ? dateTimeFormatter.format(new Date(data.expiresAt))
                : "Never"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
};
