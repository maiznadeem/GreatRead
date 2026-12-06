import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSessionState } from "../hooks/useSessionState";
import { getPlan } from "../constants/plans";

const NotesContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useNotes() {
    const context = useContext(NotesContext);
    if (!context) throw new Error("useNotes must be used inside NotesProvider");
    return context;
}

const DEFAULT_PREVIEW_OPTIONS = { notes: true, links: true, label: true };
const NO_DOWNLOADS = { address: [], timeCreated: null };

/**
 * The notes purchase in progress: the chosen plan, its categories and books, the page options,
 * and the download links once paid. Kept in sessionStorage so the Stripe round trip keeps it.
 * The storage keys are the original ones, so a purchase started before an update still loads.
 */
export function NotesProvider({ children }) {
    const [storedPlanId, setPlanId] = useSessionState("selectedButton", null);
    // The API stores the plan id as a string ("2"); the app and the purchase request use numbers.
    const plan = getPlan(Number(storedPlanId));
    const planId = plan?.id ?? null;
    const [previewOptions, setPreviewOptions] = useSessionState("previewOptions", DEFAULT_PREVIEW_OPTIONS);
    const [notesCategories, setNotesCategories] = useSessionState("notesCategories", []);
    const [notesBooks, setNotesBooks] = useSessionState("notesBooks", []);
    const [urls, setUrls] = useSessionState("urls", NO_DOWNLOADS);
    const [urlsLoading, setUrlsLoading] = useState(false);

    const hasDownloads = (urls?.address?.length ?? 0) > 0;

    // Pressing Back on Stripe Checkout can restore this page from the back/forward cache with the
    // checkout spinner still on; clear it so the buyer can try again.
    useEffect(() => {
        const onPageShow = (event) => event.persisted && setUrlsLoading(false);
        window.addEventListener("pageshow", onPageShow);
        return () => window.removeEventListener("pageshow", onPageShow);
    }, []);

    const toggleBook = useCallback(
        (book) => {
            setNotesBooks((current) =>
                current.some((item) => item._id === book._id)
                    ? current.filter((item) => item._id !== book._id)
                    : [...current, book]
            );
        },
        [setNotesBooks]
    );

    // Forgets the paid downloads and the picked books, ready for another purchase.
    const clearPurchase = useCallback(() => {
        setUrls(NO_DOWNLOADS);
        setNotesBooks([]);
    }, [setUrls, setNotesBooks]);

    const value = useMemo(
        () => ({
            planId,
            setPlanId,
            plan,
            previewOptions,
            setPreviewOptions,
            notesCategories,
            setNotesCategories,
            notesBooks,
            setNotesBooks,
            toggleBook,
            urls,
            setUrls,
            hasDownloads,
            urlsLoading,
            setUrlsLoading,
            // Books can't change once a purchase is paid for or being prepared.
            isLocked: hasDownloads || urlsLoading,
            clearPurchase,
        }),
        [
            planId,
            plan,
            setPlanId,
            previewOptions,
            setPreviewOptions,
            notesCategories,
            setNotesCategories,
            notesBooks,
            setNotesBooks,
            toggleBook,
            urls,
            setUrls,
            hasDownloads,
            urlsLoading,
            clearPurchase,
        ]
    );

    return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}
