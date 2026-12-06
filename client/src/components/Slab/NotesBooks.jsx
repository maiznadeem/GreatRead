import BookBrowser from "../Books/BookBrowser";
import BookCard from "../Books/BookCard";
import { useNotes } from "../../context/NotesContext";
import { useBookSearch } from "../../hooks/useBookSearch";
import { useCategories } from "../../hooks/useCatalog";

// The books a buyer can pick from for their notes: the plan's categories, or all of them.
const NotesBooks = () => {
    const { plan, notesCategories, notesBooks, toggleBook, isLocked } = useNotes();
    const search = useBookSearch({ scopeCategories: notesCategories });
    const { categories, isLoading: categoriesLoading } = useCategories();

    const visibleCategories =
        notesCategories.length > 0
            ? categories.filter((category) => notesCategories.includes(category.name))
            : categories;
    const canAdd = notesBooks.length < plan.books;

    return (
        <section className="mx-4 sm:mx-8">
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
        </section>
    );
};

export default NotesBooks;
