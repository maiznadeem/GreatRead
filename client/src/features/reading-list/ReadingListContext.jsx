import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { useSessionState } from "../../hooks/useSessionState";

const ReadingListContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
    const context = useContext(ReadingListContext);
    if (!context) throw new Error("useReadingList must be used inside ReadingListProvider");
    return context;
}

/**
 * The reader's reading-list goal on the home page.
 * `details` is null until the reader finishes the form: { name, period, goal, selectionChoice }.
 */
export function ReadingListProvider({ children }) {
    const [isOpen, setIsOpen] = useSessionState("isReadingListActive", false);
    const [details, setDetails] = useState(null);
    const [books, setBooks] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    // Set when the reader opens the list from a button, so the panel scrolls into view once it renders.
    const scrollOnOpen = useRef(false);

    const open = useCallback(() => {
        scrollOnOpen.current = true;
        setIsOpen(true);
    }, [setIsOpen]);

    const close = useCallback(() => setIsOpen(false), [setIsOpen]);

    const takeScrollRequest = useCallback(() => {
        const requested = scrollOnOpen.current;
        scrollOnOpen.current = false;
        return requested;
    }, []);

    const toggleBook = useCallback((book) => {
        setBooks((current) =>
            current.some((item) => item._id === book._id)
                ? current.filter((item) => item._id !== book._id)
                : [...current, book]
        );
    }, []);

    const removeBook = useCallback((bookId) => {
        setBooks((current) => current.filter((item) => item._id !== bookId));
    }, []);

    const value = useMemo(
        () => ({
            isOpen,
            open,
            close,
            takeScrollRequest,
            details,
            setDetails,
            books,
            setBooks,
            toggleBook,
            removeBook,
            isFull: Boolean(details) && books.length >= details.goal,
            selectedCategories,
            setSelectedCategories,
        }),
        [isOpen, open, close, takeScrollRequest, details, books, toggleBook, removeBook, selectedCategories]
    );

    return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}
