import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { getUrlStats } from "@/services/url-service";
import type { ShortUrl } from "@/types/url";

const queryKey = (code: string | null) => ["url-stats", code] as const;

export const useUrlStats = (
  code: string | null,
  options?: Pick<
    UseQueryOptions<ShortUrl, Error, ShortUrl, ReturnType<typeof queryKey>>,
    "enabled" | "initialData"
  >
) => {
  return useQuery<ShortUrl, Error, ShortUrl, ReturnType<typeof queryKey>>({
    queryKey: queryKey(code),
    queryFn: () => {
      if (!code) {
        throw new Error("Missing short code");
      }
      return getUrlStats(code);
    },
    enabled: Boolean(code),
    staleTime: 15_000,
    ...options,
  });
};
