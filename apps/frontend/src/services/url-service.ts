import { http } from "@/lib/http";
import type { CreateShortUrlPayload, ShortUrl } from "@/types/url";

const urlsBasePath = "/api/v1/urls";

export const createShortUrl = async (
  payload: CreateShortUrlPayload
): Promise<ShortUrl> => {
  return http<ShortUrl>({
    path: urlsBasePath,
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const getUrlStats = async (code: string): Promise<ShortUrl> => {
  return http<ShortUrl>({
    path: `${urlsBasePath}/${encodeURIComponent(code)}/stats`,
    method: "GET",
  });
};
