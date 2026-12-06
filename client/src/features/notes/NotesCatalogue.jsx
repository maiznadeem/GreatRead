import Box from "@mui/material/Box";

import BookBrowser from "../catalogue/BookBrowser";
import BookCard from "../catalogue/BookCard";
import { useNotes } from "./NotesContext";
import { useBookSearch } from "../catalogue/useBookSearch";
import { useCategories } from "../catalogue/useCatalog";

// The books a buyer can pick from for their notes: the plan's categories, or all of them.
export default function NotesCatalogue() {
    const { plan, notesCategories, notesBooks, toggleBook, isLocked } = useNotes();
    const search = useBookSearch({ scopeCategories: notesCategories });
    const { categories, isLoading: categoriesLoading } = useCategories();

    const visibleCategories =
        notesCategories.length > 0
            ? categories.filter((category) => notesCategories.includes(category.name))
            : categories;
    const canAdd = notesBooks.length < plan.books;

    return (
        <Box component="section" sx={{ mx: { xs: 2, sm: 4 } }}>
            <BookBrowser
                listId="notessection"
                search={search}
                categories={visibleCategories}
                categoriesLoading={categoriesLoading}
                renderBook={(book, categoryByName) => (
                    <BookCard
                        key={book._id}
                        book={book}
                        categoryByName={categoryByName}
                        selection={{
                            selected: notesBooks.some((item) => item._id === book._id),
                            canAdd,
                            locked: isLocked,
                            selectedLabel: "Added",
                            onToggle: toggleBook,
                        }}
                    />
                )}
            />
        </Box>
    );
}
