import { AsyncState } from "@/types/tenant";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

export function useAsyncQuery<TData>(options: UseQueryOptions<TData, Error>) {
  const query = useQuery<TData, Error>(options);

  const asyncState: AsyncState<TData> = query.isLoading
    ? { status: "loading" }
    : query.isError
      ? { status: "error", retryable: true, error: query.error.message }
      : query.data != undefined
        ? {
            status: "success",
            data: query.data,
            fetchedAt: new Date(query.dataUpdatedAt).toLocaleDateString(),
          }
        : { status: "idle" };

  return { ...query, asyncState };
}
