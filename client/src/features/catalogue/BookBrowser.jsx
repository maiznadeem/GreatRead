import { useMemo } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";

import CategoryChips from "./CategoryChips";
import { BookCardSkeleton } from "./BookCard";
import LoadingStatus from "../../components/LoadingStatus";
import { PAGE_SIZES } from "./useBookSearch";

// Space above the grid for the covers that overhang each card's top edge.
const COVER_OVERHANG = 8;

const GRID_SX = {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)", xxl: "repeat(4, 1fr)" },
    columnGap: 6,
    rowGap: 10,
    ml: { xs: 2, sm: 4 },
};

function BookGrid({ children }) {
    return <Box sx={GRID_SX}>{children}</Box>;
}

function SearchField({ value, onChange, onSubmit, onClear }) {
    return (
        <Box
            component="form"
            role="search"
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
            sx={{ width: "100%", maxWidth: { sm: 390 } }}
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
        </Box>
    );
}

function Message({ children, action }) {
    return (
        <Stack spacing={2} sx={{ minHeight: "40vh", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            <Typography variant="subtitle2" color="text.secondary">
                {children}
            </Typography>
            {action}
        </Stack>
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
        <Stack spacing={2} sx={{ alignItems: "center" }}>
            <Divider flexItem />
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
            <Stack
                direction="row"
                sx={{ flexWrap: "wrap", alignItems: "center", justifyContent: "center", columnGap: 3, rowGap: 1 }}
            >
                {totalCount > 0 && !error && (
                    <Typography variant="subtitle2" color="text.secondary">
                        Showing {first}–{last} of {totalCount} books
                    </Typography>
                )}
                <TextField
                    select
                    size="small"
                    label="Books per page"
                    value={pageSize}
                    onChange={(event) => search.changePageSize(Number(event.target.value))}
                    sx={{ minWidth: 140 }}
                >
                    {PAGE_SIZES.map((size) => (
                        <MenuItem key={size} value={size}>
                            {size}
                        </MenuItem>
                    ))}
                </TextField>
            </Stack>
        </Stack>
    );
}

/**
 * The searchable, filterable, paginated book list shared by the home and notes pages. It is the
 * only place the site paginates. `search` is the state from useBookSearch;
 * `renderBook(book, categoryByName)` draws each book (normally a BookCard).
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
            <BookGrid>
                <LoadingStatus label="Loading books" />
                {Array.from({ length: placeholderCount }, (_, index) => (
                    <BookCardSkeleton key={index} />
                ))}
            </BookGrid>
        );
    } else if (books.length === 0) {
        content = (
            <Message action={<Button variant="outlined" onClick={state.resetFilters}>Clear search and filters</Button>}>
                {emptyMessage(searchTerm, selectedCategories.length > 0)}
            </Message>
        );
    } else {
        content = <BookGrid>{books.map((book) => renderBook(book, categoryByName))}</BookGrid>;
    }

    return (
        <Stack component="section" aria-label="Books" spacing={{ xs: 3, sm: 5 }}>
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
            <Box
                id={listId}
                ref={attachList}
                aria-busy={isLoading}
                sx={{
                    pt: COVER_OVERHANG,
                    // Lands the first row (and its overhanging covers) below the header when scrolled to.
                    scrollMarginTop: (theme) => theme.spacing(14),
                    // Stops the browser shifting the page while cards swap in and out.
                    overflowAnchor: "none",
                }}
            >
                {content}
            </Box>
            <ListFooter search={state} />
        </Stack>
    );
}
