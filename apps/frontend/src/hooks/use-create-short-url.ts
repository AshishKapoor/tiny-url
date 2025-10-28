import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { CreateShortUrlPayload, ShortUrl } from "@/types/url";
import { createShortUrl } from "@/services/url-service";

const mutationKey = ["create-short-url"];

export const useCreateShortUrl = () => {
  const queryClient = useQueryClient();

  return useMutation<ShortUrl, Error, CreateShortUrlPayload>({
    mutationKey,
    mutationFn: (payload: CreateShortUrlPayload) => createShortUrl(payload),
    onSuccess: (data: ShortUrl) => {
      queryClient.setQueryData(["url-stats", data.code], data);
    },
  });
};
