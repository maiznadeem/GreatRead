import { useEffect, useState } from "react";
import { getBooks } from "../../api/client";

export const PAGE_SIZES = [12, 36, 72, 96];

const EMPTY = [];
const SEARCH_DELAY_MS = 400;

const PHONE_PAGE_SIZE = 12;
const DEFAULT_PAGE_SIZE = 36;

function defaultPageSize() {
    return window.matchMedia("(max-width: 768px)").matches ? PHONE_PAGE_SIZE : DEFAULT_PAGE_SIZE;
}

/**
 * State and data for a paginated, filterable book list.
 *
 * `scopeCategories` limits the list when no category filter is picked (the notes page uses the
 * categories the buyer's plan covers). Every change goes through one request keyed on the query,
 * so a slow response for an old query can never overwrite a newer one.
 */
export function useBookSearch({ scopeCategories = EMPTY, initialSearch = "" } = {}) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [selectedCategories, setSelectedCategories] = useState(EMPTY);
    const [searchInput, setSearchInput] = useState(initialSearch);
    const [searchTerm, setSearchTerm] = useState(initialSearch.trim());
    const [attempt, setAttempt] = useState(0);
    const [response, setResponse] = useState({ key: null, books: EMPTY, totalCount: 0, error: null });
    // The list element, kept in state (not a ref) so the hook's result is plain render data.
    const [listElement, attachList] = useState(null);

    const categories = selectedCategories.length ? selectedCategories : scopeCategories;
    const requestKey = JSON.stringify([page, pageSize, categories, searchTerm, attempt]);
    const isLoading = response.key !== requestKey;

    useEffect(() => {
        const [requestPage, limit, filter, term] = JSON.parse(requestKey);
        let active = true;
        getBooks((requestPage - 1) * limit, limit, filter, term).then(
            (data) => active && setResponse({ key: requestKey, books: data.books, totalCount: data.totalCount, error: null }),
            (error) => {
                if (!active) return;
                console.error(error);
                setResponse({ key: requestKey, books: EMPTY, totalCount: 0, error });
            }
        );
        return () => {
            active = false;
        };
    }, [requestKey]);

    // Search as the reader types, once they pause. Enter (submitSearch) skips the wait.
    useEffect(() => {
        const term = searchInput.trim();
        if (term === searchTerm) return undefined;
        const timer = setTimeout(() => {
            setSearchTerm(term);
            setPage(1);
        }, SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [searchInput, searchTerm]);

    // The list keeps its height while loading (placeholders), so it is safe to scroll straight away.
    const scrollToList = () => listElement?.scrollIntoView({ behavior: "smooth", block: "start" });

    const goToPage = (nextPage) => {
        if (nextPage === page) return;
        setPage(nextPage);
        scrollToList();
    };

    const changePageSize = (nextSize) => {
        if (nextSize === pageSize) return;
        setPageSize(nextSize);
        setPage(1);
        scrollToList();
    };

    const toggleCategory = (name) => {
        setSelectedCategories((current) =>
            current.includes(name) ? current.filter((category) => category !== name) : [...current, name]
        );
        setPage(1);
    };

    const submitSearch = () => {
        setSearchTerm(searchInput.trim());
        setPage(1);
    };

    const clearSearch = () => {
        setSearchInput("");
        setSearchTerm("");
        setPage(1);
    };

    const clearCategories = () => {
        setSelectedCategories(EMPTY);
        setPage(1);
    };

    const resetFilters = () => {
        clearSearch();
        setSelectedCategories(EMPTY);
    };

    // How many placeholders to show so the list keeps roughly its final height while loading.
    const remaining = response.totalCount - (page - 1) * pageSize;
    const placeholderCount = response.totalCount > 0 ? Math.min(pageSize, Math.max(remaining, 1)) : Math.min(pageSize, 12);

    return {
        books: response.books,
        totalCount: response.totalCount,
        error: response.error,
        isLoading,
        placeholderCount,
        page,
        pageSize,
        selectedCategories,
        searchInput,
        searchTerm,
        attachList,
        setSearchInput,
        submitSearch,
        clearSearch,
        resetFilters,
        clearCategories,
        goToPage,
        changePageSize,
        toggleCategory,
        retry: () => setAttempt((count) => count + 1),
    };
}
