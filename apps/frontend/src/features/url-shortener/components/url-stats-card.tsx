import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ShortUrl } from "@/types/url";

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

type UrlStatsCardProps = {
  data: ShortUrl;
  isLoading?: boolean;
};

export const UrlStatsCard = ({
  data,
  isLoading = false,
}: UrlStatsCardProps) => {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle>Performance overview</CardTitle>
        <CardDescription>
          Basic telemetry for this short link. Stats refresh automatically after
          creation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Stats update every few seconds</span>
          {isLoading ? (
            <span className="font-medium text-foreground">Refreshing…</span>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-background p-4 shadow-sm">
            <p className="text-xs uppercase text-muted-foreground">
              Total clicks
            </p>
            <p className="mt-2 text-2xl font-semibold">{data.hitCount}</p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4 shadow-sm">
            <p className="text-xs uppercase text-muted-foreground">
              Last accessed
            </p>
            <p className="mt-2 text-sm font-medium">
              {data.lastAccessedAt
                ? dateTimeFormatter.format(new Date(data.lastAccessedAt))
                : "No visits yet"}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4 shadow-sm">
            <p className="text-xs uppercase text-muted-foreground">
              Short code
            </p>
            <p className="mt-2 font-mono text-sm">{data.code}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
