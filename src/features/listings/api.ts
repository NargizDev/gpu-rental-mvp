import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../../shared/api/httpClient";
import type { Job } from "../../shared/types";
import type { Listing, ListingCreateInput } from "./types";

export const listingsQueryKey = ["listings"] as const;
export const listingJobsQueryKey = (listingId: number) =>
  ["listings", listingId, "jobs"] as const;

export function listListings() {
  return apiRequest<Listing[]>("/listings");
}

export function getListing(listingId: number) {
  return apiRequest<Listing>(`/listings/${listingId}`);
}

export function createListing(input: ListingCreateInput) {
  return apiRequest<Listing>("/listings", {
    method: "POST",
    body: input,
  });
}

export function getListingJobs(listingId: number) {
  return apiRequest<Job[]>(`/listings/${listingId}/jobs`);
}

export function useListings() {
  return useQuery({
    queryKey: listingsQueryKey,
    queryFn: listListings,
  });
}

export function useListingJobs(listingId: number | null) {
  return useQuery({
    queryKey: listingId ? listingJobsQueryKey(listingId) : ["listings", "jobs", "disabled"],
    queryFn: () => getListingJobs(listingId as number),
    enabled: typeof listingId === "number" && Number.isFinite(listingId),
    refetchInterval: 5000,
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createListing,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: listingsQueryKey });
    },
  });
}
