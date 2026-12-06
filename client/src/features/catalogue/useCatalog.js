import { getCategories, getTopPicks } from "../../api/client";
import { cacheRequest, useCachedRequest } from "../../hooks/useCachedRequest";

const EMPTY = [];

const loadCategories = cacheRequest(() =>
    getCategories().then((categories) =>
        [...categories].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }))
    )
);

const loadTopPicks = cacheRequest(() => getTopPicks().then((topPicks) => topPicks?.books ?? EMPTY));

// Every category, sorted by name. Fetched once per page load and shared by all callers.
export function useCategories() {
    const { data, isLoading, error } = useCachedRequest(loadCategories, EMPTY);
    return { categories: data, isLoading, error };
}

// This month's top picks (books). Fetched once per page load and shared by all callers.
export function useTopPicks() {
    const { data, isLoading, error } = useCachedRequest(loadTopPicks, EMPTY);
    return { topPicks: data, isLoading, error };
}
