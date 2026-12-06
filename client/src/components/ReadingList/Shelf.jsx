import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import Button from "@mui/material/Button";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import waves from "../../assets/backgrounds/waves.png";
import enabled from "../../assets/buttons/enabled.svg";
import disabled from "../../assets/buttons/disabled.svg";
import remove from "../../assets/buttons/Remove.svg";
import { useReadingList } from "../../context/ReadingListContext";
import { SELECTION } from "../../constants/readingList";
import { useCategories } from "../../hooks/useCatalog";
import { getRandomBooks } from "../../utils/api";
import { SITE_URL } from "../../config";
import CategoryChips from "../Category/CategoryChips";
import CoverImage from "../ui/CoverImage";
import Skeleton, { LoadingStatus } from "../ui/Skeleton";

// The PDF library is large, so it loads only when the reader opens the download dialog.
const PDFModal = lazy(() => import("./PDF/PDFModal"));

const spring = { type: "spring", stiffness: 260, damping: 30 };
const MAX_ROWS = 2;

function slidesToShowFor(width) {
    if (width <= 600) return 2;
    if (width <= 800) return 3;
    if (width <= 950) return 4;
    if (width <= 1100) return 5;
    return 6;
}

const bookCount = (count) => (count === 1 ? "1 book" : `${count} books`);

const arrowButton =
    "absolute top-1/2 z-10 -translate-y-1/2 rounded-full transition-opacity focus-visible:outline-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-10";

/** The reader's shelf: category chips (when the app picks the books), the books, and PDF / LinkedIn actions. */
export default function Shelf() {
    const { details, books, setBooks, removeBook, selectedCategories, setSelectedCategories } = useReadingList();
    const { name, goal, period, selectionChoice } = details;
    const { categories, isLoading: categoriesLoading } = useCategories();

    const [isLoading, setIsLoading] = useState(false);
    const [windowWidth, setWindowWidth] = useState(() => window.innerWidth);
    const [page, setPage] = useState(0);
    const [isPdfOpen, setIsPdfOpen] = useState(false);
    const previousCategories = useRef(selectedCategories);

    useEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // "Choose for me": whenever the categories change, replace the shelf with random books from them.
    useEffect(() => {
        if (selectedCategories === previousCategories.current) return;
        previousCategories.current = selectedCategories;
        if (selectedCategories.length === 0) {
            setIsLoading(false);
            return;
        }

        let cancelled = false;
        setIsLoading(true);
        getRandomBooks(selectedCategories, goal, [])
            .then((randomBooks) => {
                if (!cancelled) setBooks(randomBooks);
            })
            .catch((error) => console.error(error))
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [selectedCategories, goal, setBooks]);

    const toggleCategory = (categoryName) =>
        setSelectedCategories((current) =>
            current.includes(categoryName)
                ? current.filter((item) => item !== categoryName)
                : [...current, categoryName]
        );

    const slidesToShow = slidesToShowFor(windowWidth);
    const rows = Math.max(1, Math.min(MAX_ROWS, Math.ceil(books.length / slidesToShow)));
    const perPage = slidesToShow * rows;
    const pageCount = Math.max(1, Math.ceil(books.length / perPage));
    const currentPage = Math.min(page, pageCount - 1);

    const pages = useMemo(() => {
        const result = [];
        for (let i = 0; i < books.length; i += perPage) result.push(books.slice(i, i + perPage));
        return result;
    }, [books, perPage]);

    const postDescription =
        `I made a reading goal of ${bookCount(books.length)} for ${period} on Great Read!\nCreate yours at: ${SITE_URL}\n` +
        "Find books categorised as Procrastination Killers, Finding Yourself and Mind Tabs.";
    const linkedInShareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(postDescription)}`;

    const emptyMessage =
        selectionChoice === SELECTION.CHOOSE_FOR_ME
            ? "Select your categories and we will stack your shelf."
            : "Select books from below to add to your shelf.";

    return (
        <div
            className="w-full max-w-[680px] rounded-xl bg-surface px-6 py-3 sm:px-8 sm:py-0"
            style={{ backgroundImage: `url(${waves})`, backgroundPosition: "left top", backgroundSize: "600px" }}
        >
            <div className="flex flex-col items-center gap-4 py-4 sm:py-8">
                <h2 className="text-center text-xl font-semibold text-ink sm:text-2xl">{name}&apos;s Reading List</h2>
                <div className="text-center text-lg font-semibold text-primary sm:text-xl">
                    <p>
                        {books.length} out of {bookCount(goal)}
                    </p>
                    <p>for {period}</p>
                </div>
                {selectionChoice === SELECTION.CHOOSE_FOR_ME && (
                    <CategoryChips
                        layout="scroll"
                        className="w-full"
                        label="Choose categories for your shelf"
                        categories={categories}
                        isLoading={categoriesLoading}
                        selected={selectedCategories}
                        onToggle={toggleCategory}
                        isDisabled={() => isLoading}
                    />
                )}
                <div className="flex min-h-[200px] w-full items-center justify-center rounded-xl border-2 border-dashed border-muted bg-surface">
                    {isLoading ? (
                        <div className="flex justify-center gap-2 p-2">
                            <LoadingStatus label="Stacking your shelf" />
                            {Array.from({ length: Math.min(goal, slidesToShow) }, (_, index) => (
                                <Skeleton key={index} className="h-36 w-24 rounded-md" />
                            ))}
                        </div>
                    ) : books.length === 0 ? (
                        <p className="p-2 text-center text-base text-muted sm:text-lg">{emptyMessage}</p>
                    ) : (
                        <div className="relative w-[90%] p-2 lg:w-[600px]">
                            <button
                                type="button"
                                aria-label="Previous books"
                                disabled={currentPage === 0}
                                onClick={() => setPage(currentPage - 1)}
                                className={`${arrowButton} -left-5`}
                            >
                                <img src={disabled} alt="" className="size-8" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next books"
                                disabled={currentPage >= pageCount - 1}
                                onClick={() => setPage(currentPage + 1)}
                                className={`${arrowButton} -right-5`}
                            >
                                <img src={enabled} alt="" className="size-8" />
                            </button>
                            <div className="overflow-hidden">
                                <motion.div className="flex" animate={{ x: `-${currentPage * 100}%` }} transition={spring}>
                                    {pages.map((pageBooks, pageIndex) => (
                                        <div
                                            key={pageBooks[0]._id}
                                            className="grid w-full shrink-0 auto-rows-[160px] gap-2"
                                            style={{ gridTemplateColumns: `repeat(${slidesToShow}, minmax(0, 1fr))` }}
                                            inert={pageIndex !== currentPage}
                                        >
                                            {pageBooks.map((book) => (
                                                <div key={book._id} className="flex h-[160px] justify-center overflow-hidden">
                                                    <div className="relative mr-2 mt-2">
                                                        <CoverImage
                                                            src={book.image}
                                                            alt={book.title}
                                                            className="h-36 w-24 rounded-md shadow-md"
                                                        />
                                                        <button
                                                            type="button"
                                                            aria-label={`Remove ${book.title} from your shelf`}
                                                            onClick={() => removeBook(book._id)}
                                                            className="absolute -right-2 -top-2 rounded-full focus-visible:outline-2 focus-visible:outline-primary"
                                                        >
                                                            <img src={remove} alt="" className="size-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </motion.div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex w-full flex-col items-center justify-center gap-3 text-ink">
                    <p className="text-center text-sm">
                        You will be able to download it as a PDF and/or share it on your LinkedIn.
                    </p>
                    <div className="flex gap-4">
                        <Button
                            variant="contained"
                            startIcon={<PictureAsPdfIcon />}
                            disabled={books.length === 0}
                            onClick={() => setIsPdfOpen(true)}
                        >
                            Download
                        </Button>
                        <Button
                            variant="outlined"
                            component="a"
                            href={linkedInShareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            startIcon={<LinkedInIcon />}
                        >
                            Share
                        </Button>
                    </div>
                    {isPdfOpen && (
                        <Suspense fallback={null}>
                            <PDFModal open onClose={() => setIsPdfOpen(false)} />
                        </Suspense>
                    )}
                </div>
            </div>
        </div>
    );
}
