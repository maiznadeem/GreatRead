import { useEffect, useState } from "react";

// Wraps a no-argument request so every caller shares one in-flight promise and its result.
// A failed request is forgotten, so the next caller tries again.
export function cacheRequest(request) {
    let pending = null;
    return function cached() {
        pending ??= request().catch((error) => {
            pending = null;
            throw error;
        });
        return pending;
    };
}

// Loads a cached request into component state: { data, isLoading, error }.
export function useCachedRequest(cachedRequest, initialData) {
    const [state, setState] = useState({ data: initialData, isLoading: true, error: null });

    useEffect(() => {
        let active = true;
        cachedRequest().then(
            (data) => active && setState({ data, isLoading: false, error: null }),
            (error) => {
                if (!active) return;
                console.error(error);
                setState({ data: initialData, isLoading: false, error });
            }
        );
        return () => {
            active = false;
        };
        // initialData is a placeholder; only the request identity matters.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cachedRequest]);

    return state;
}
