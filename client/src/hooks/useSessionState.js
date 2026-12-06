import { useEffect, useState } from "react";

function readSession(key, fallback) {
    try {
        const stored = sessionStorage.getItem(key);
        return stored === null ? fallback : JSON.parse(stored);
    } catch {
        return fallback;
    }
}

// useState that survives a reload within the tab (sessionStorage).
export function useSessionState(key, initialValue) {
    const [value, setValue] = useState(() => readSession(key, initialValue));

    useEffect(() => {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Storage can be full or blocked; the in-memory value still works.
        }
    }, [key, value]);

    return [value, setValue];
}
