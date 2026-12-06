import { useMemo } from "react";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Pagination from "@mui/material/Pagination";
import TextField from "@mui/material/TextField";
import useMediaQuery from "@mui/material/useMediaQuery";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";

import CategoryChips from "../Category/CategoryChips";
import { BookCardSkeleton } from "./BookCard";
import { LoadingStatus } from "../ui/Skeleton";
import { PAGE_SIZES } from "../../hooks/useBookSearch";

const GRID = "ml-4 grid grid-cols-1 gap-x-12 gap-y-20 sm:ml-8 md:grid-cols-2 xl:grid-cols-3 xl2:grid-cols-4";

function SearchField({ value, onChange, onSubmit, onClear }) {
    return (
        <form
            role="search"
            className="w-full sm:max-w-[390px]"
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <TextField
                fullWidth
                size="small"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Search by title or author..."
                slotProps={{
                    htmlInput: { "aria-label": "Search books by title or author", enterKeyHint: "search" },
                    input: {
                        sx: { bgcolor: "background.paper", fontSize: 14 },
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" />
                            </InputAdornment>
                        ),
                        endAdornment: value && (
                            <InputAdornment position="end">
                                <IconButton size="small" edge="end" aria-label="Clear search" onClick={onClear}>
                                    <ClearIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    },
                }}
            />
        </form>
    );
}

function Message({ children, action }) {
    return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-center font-semibold text-muted">
            <p>{children}</p>
            {action}
        </div>
    );
}

function emptyMessage(searchTerm, filtered) {
    if (searchTerm && filtered) return "No books match that search in these categories. Try another search or more categories.";
    if (searchTerm) return "No books match that search. Try another title or author.";
    return "No books in these categories yet. Try including more categories.";
}

function ListFooter({ search }) {
    const compact = useMediaQuery((theme) => theme.breakpoints.down("sm"));
    const { page, pageSize, totalCount, isLoading, error } = search;
    const pageCount = Math.ceil(totalCount / pageSize);
    const first = (page - 1) * pageSize + 1;
    const last = Math.min(page * pageSize, totalCount);

    return (
        <div className="flex flex-col items-center gap-4 border-t border-primary/20 pt-6">
            {pageCount > 1 && (
                <Pagination
                    count={pageCount}
                    page={page}
                    onChange={(_, value) => search.goToPage(value)}
                    disabled={isLoading}
                    color="primary"
                    shape="rounded"
                    size={compact ? "small" : "medium"}
                    siblingCount={compact ? 0 : 1}
                    showFirstButton={!compact}
                    showLastButton={!compact}
                />
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-muted sm:text-sm">
                {totalCount > 0 && !error && (
                    <span>
                        Showing {first}–{last} of {totalCount} books
                    </span>
                )}
                <label className="flex items-center gap-2">
                    Books per page
                    <select
                        value={pageSize}
                        onChange={(event) => search.changePageSize(Number(event.target.value))}
                        className="rounded-md border border-primary/30 bg-white px-2 py-1 text-ink focus-visible:outline-2 focus-visible:outline-primary"
                    >
                        {PAGE_SIZES.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
        </div>
    );
}

/**
 * The searchable, filterable, paginated book list shared by the home and notes pages.
 * `search` is the state from useBookSearch; `renderBook(book, categoryByName)` draws each book.
 * While a page loads, card-shaped skeletons hold the list's height so the page doesn't jump.
 */
export default function BookBrowser({ search, categories, categoriesLoading, renderBook, listId }) {
    // Pull the list's ref callback out on its own: the React Compiler treats anything passed to
    // `ref` as a ref, and would otherwise flag every other read of `search` during render.
    const { attachList, ...state } = search;
    const { books, isLoading, error, placeholderCount, searchTerm, selectedCategories } = state;
    const categoryByName = useMemo(() => new Map(categories.map((category) => [category.name, category])), [categories]);

    let content;
    if (error) {
        content = (
            <Message action={<Button variant="contained" onClick={state.retry}>Try again</Button>}>
                We couldn&apos;t load the books. Please check your connection and try again.
            </Message>
        );
    } else if (isLoading) {
        content = (
            <div className={GRID}>
                <LoadingStatus label="Loading books" />
                {Array.from({ length: placeholderCount }, (_, index) => (
                    <BookCardSkeleton key={index} />
                ))}
            </div>
        );
    } else if (books.length === 0) {
        content = (
            <Message action={<Button variant="outlined" onClick={state.resetFilters}>Clear search and filters</Button>}>
                {emptyMessage(searchTerm, selectedCategories.length > 0)}
            </Message>
        );
    } else {
        content = <div className={GRID}>{books.map((book) => renderBook(book, categoryByName))}</div>;
    }

    return (
        <section aria-label="Books" className="flex flex-col gap-6 sm:gap-10">
            <CategoryChips
                categories={categories}
                isLoading={categoriesLoading}
                selected={selectedCategories}
                onToggle={state.toggleCategory}
            />
            <SearchField
                value={state.searchInput}
                onChange={state.setSearchInput}
                onSubmit={state.submitSearch}
                onClear={state.clearSearch}
            />
            {/* overflow-anchor: none stops the browser shifting the page while cards swap in and out. */}
            <div
                id={listId}
                ref={attachList}
                aria-busy={isLoading}
                className="mt-12 scroll-mt-44 [overflow-anchor:none] sm:mt-14"
            >
                {content}
            </div>
            <ListFooter search={state} />
        </section>
    );
}
