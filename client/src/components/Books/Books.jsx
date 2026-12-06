import { useMemo } from "react";
import BookBrowser from "./BookBrowser";
import BookCard from "./BookCard";
import { useBookSearch } from "../../hooks/useBookSearch";
import { useCategories, useTopPicks } from "../../hooks/useCatalog";
import { useReadingList } from "../../context/ReadingListContext";

/**
 * The home page catalogue. While the reading list is open, books can be put on the shelf.
 * `initialSearch` pre-fills the search (the parent remounts this with a new key to change it).
 */
export default function Books({ initialSearch = "" }) {
    const search = useBookSearch({ initialSearch });
    const { categories, isLoading: categoriesLoading } = useCategories();
    const { topPicks } = useTopPicks();
    const { isOpen, details, books: shelf, isFull, toggleBook } = useReadingList();

    const featuredIds = useMemo(() => new Set(topPicks.map((book) => book._id)), [topPicks]);
    const shelfIds = useMemo(() => new Set(shelf.map((book) => book._id)), [shelf]);
    const canPick = isOpen && Boolean(details);

    return (
        <div className="mx-4 mt-10 sm:mx-8 sm:my-20">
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
        </div>
    );
}
