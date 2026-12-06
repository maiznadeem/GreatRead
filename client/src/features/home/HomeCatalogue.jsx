import { useMemo } from "react";
import Box from "@mui/material/Box";
import BookBrowser from "../catalogue/BookBrowser";
import BookCard from "../catalogue/BookCard";
import { useBookSearch } from "../catalogue/useBookSearch";
import { useCategories, useTopPicks } from "../catalogue/useCatalog";
import { useReadingList } from "../reading-list/ReadingListContext";

/**
 * The home page catalogue. While the reading list is open, books can be put on the shelf.
 * `initialSearch` pre-fills the search (the parent remounts this with a new key to change it).
 */
export default function HomeCatalogue({ initialSearch = "" }) {
    const search = useBookSearch({ initialSearch });
    const { categories, isLoading: categoriesLoading } = useCategories();
    const { topPicks } = useTopPicks();
    const { isOpen, details, books: shelf, isFull, toggleBook } = useReadingList();

    const featuredIds = useMemo(() => new Set(topPicks.map((book) => book._id)), [topPicks]);
    const shelfIds = useMemo(() => new Set(shelf.map((book) => book._id)), [shelf]);
    const canPick = isOpen && Boolean(details);

    return (
        <Box sx={{ mx: { xs: 2, sm: 4 }, mt: { xs: 5, sm: 10 }, mb: { sm: 10 } }}>
            <BookBrowser
                listId="booksection"
                search={search}
                categories={categories}
                categoriesLoading={categoriesLoading}
                renderBook={(book, categoryByName) => (
                    <BookCard
                        key={book._id}
                        book={book}
                        categoryByName={categoryByName}
                        featured={featuredIds.has(book._id)}
                        selection={
                            canPick
                                ? {
                                      selected: shelfIds.has(book._id),
                                      canAdd: !isFull,
                                      selectedLabel: "On Shelf",
                                      onToggle: toggleBook,
                                  }
                                : undefined
                        }
                    />
                )}
            />
        </Box>
    );
}
