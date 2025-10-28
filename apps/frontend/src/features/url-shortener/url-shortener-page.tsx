import { useCallback, useMemo, useState } from "react";
import { ExternalLink, Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useUrlStats } from "@/hooks/use-url-stats";
import type { ShortUrl } from "@/types/url";
import { AnalyticsLookupCard } from "@/features/url-shortener/components/analytics-lookup-card";
import { CreateShortUrlForm } from "@/features/url-shortener/components/create-short-url-form";
import { ShortUrlResult } from "@/features/url-shortener/components/short-url-result";
import { UrlStatsCard } from "@/features/url-shortener/components/url-stats-card";

export const UrlShortenerPage = () => {
  const [lastCreated, setLastCreated] = useState<ShortUrl | null>(null);
  const [activeCode, setActiveCode] = useState<string | null>(null);

  const { data: stats, isFetching } = useUrlStats(activeCode, {
    enabled: Boolean(activeCode),
    initialData: lastCreated ?? undefined,
  });

  const handleSuccess = useCallback((data: ShortUrl) => {
    setLastCreated(data);
    setActiveCode(data.code);
  }, []);

  const handleReset = useCallback(() => {
    setLastCreated(null);
    setActiveCode(null);
  }, []);

  const latestResult = useMemo(
    () => stats ?? lastCreated,
    [lastCreated, stats]
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <header className="border-b border-border bg-background/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            <span className="text-lg font-semibold">tiny-url</span>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <a
              href="https://bytebytego.com/courses/system-design-interview/design-a-url-shortener"
              target="_blank"
              rel="noreferrer"
            >
              Reference
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      </header>

      <main className="container flex flex-col gap-8 py-12 lg:py-16">
        <section className="mx-auto w-full max-w-2xl space-y-8">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Shorten links with confidence
            </h1>
            <p className="text-muted-foreground">
              Generate branded short URLs, share them instantly, and monitor
              performance in real time.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Create a short link</CardTitle>
              <CardDescription>
                Paste the destination URL, add an optional custom alias, and set
                an expiration window.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateShortUrlForm
                onSuccess={handleSuccess}
                onReset={handleReset}
              />
            </CardContent>
          </Card>

          {latestResult && <ShortUrlResult data={latestResult} />}

          {stats && <UrlStatsCard data={stats} isLoading={isFetching} />}

          <AnalyticsLookupCard initialCode={lastCreated?.code ?? null} />
        </section>
      </main>
    </div>
  );
};
