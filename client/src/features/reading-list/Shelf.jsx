import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import enabled from "../../assets/buttons/enabled.svg";
import disabled from "../../assets/buttons/disabled.svg";
import remove from "../../assets/buttons/Remove.svg";
import { useReadingList } from "./ReadingListContext";
import { PANEL_SX, SELECTION } from "./constants";
import { useCategories } from "../catalogue/useCatalog";
import { getRandomBooks } from "../../api/client";
import { SITE_URL } from "../../config";
import CategoryChips from "../catalogue/CategoryChips";
import Book3D from "../../components/Book3D";
import LoadingStatus from "../../components/LoadingStatus";

// The PDF library is large, so it loads only when the reader opens the download dialog.
const PDFModal = lazy(() => import("./pdf/PDFModal"));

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

const ARROW_SX = { position: "absolute", top: "50%", transform: "translateY(-50%)", zIndex: 1, p: 0, "&.Mui-disabled": { opacity: 0.1 } };
const ARROW_ICON_SX = { width: 32, height: 32 };
const PANEL = { ...PANEL_SX, maxWidth: 680, py: { xs: 1.5, sm: 0 } };
const CONTENT_SX = { alignItems: "center", py: { xs: 2, sm: 4 } };
const SHELF_SX = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: 200,
    bgcolor: "surface.main",
};
const CAROUSEL_SX = { position: "relative", width: { xs: "90%", lg: 600 }, p: 1 };
const COVER_SIZE = { width: 96, height: 144 };
const REMOVE_SX = { position: "absolute", top: -8, right: -8, width: 16, height: 16 };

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
        <Paper variant="surface" sx={PANEL}>
            <Stack spacing={2} sx={CONTENT_SX}>
                <Typography variant="h4" component="h2" align="center" sx={{ px: 5 }}>
                    {name}&apos;s Reading List
                </Typography>
                <Box sx={{ textAlign: "center" }}>
                    <Typography variant="subtitle1" color="primary">
                        {books.length} out of {bookCount(goal)}
                    </Typography>
                    <Typography variant="subtitle1" color="primary">
                        for {period}
                    </Typography>
                </Box>
                {selectionChoice === SELECTION.CHOOSE_FOR_ME && (
                    <Box sx={{ width: "100%", minWidth: 0 }}>
                        <CategoryChips
                            layout="scroll"
                            label="Choose categories for your shelf"
                            categories={categories}
                            isLoading={categoriesLoading}
                            selected={selectedCategories}
                            onToggle={toggleCategory}
                            isDisabled={() => isLoading}
                        />
                    </Box>
                )}
                <Paper variant="dashed" sx={SHELF_SX}>
                    {isLoading ? (
                        <Stack direction="row" spacing={1} sx={{ justifyContent: "center", p: 1 }}>
                            <LoadingStatus label="Stacking your shelf" />
                            {Array.from({ length: Math.min(goal, slidesToShow) }, (_, index) => (
                                <Skeleton key={index} variant="rounded" width={96} height={144} />
                            ))}
                        </Stack>
                    ) : books.length === 0 ? (
                        <Typography color="text.secondary" align="center" sx={{ p: 1 }}>
                            {emptyMessage}
                        </Typography>
                    ) : (
                        <Box sx={CAROUSEL_SX}>
                            <IconButton
                                aria-label="Previous books"
                                disabled={currentPage === 0}
                                onClick={() => setPage(currentPage - 1)}
                                sx={{ ...ARROW_SX, left: -20 }}
                            >
                                <Box component="img" src={disabled} alt="" sx={ARROW_ICON_SX} />
                            </IconButton>
                            <IconButton
                                aria-label="Next books"
                                disabled={currentPage >= pageCount - 1}
                                onClick={() => setPage(currentPage + 1)}
                                sx={{ ...ARROW_SX, right: -20 }}
                            >
                                <Box component="img" src={enabled} alt="" sx={ARROW_ICON_SX} />
                            </IconButton>
                            <Box sx={{ overflow: "hidden" }}>
                                <Box
                                    component={motion.div}
                                    sx={{ display: "flex" }}
                                    animate={{ x: `-${currentPage * 100}%` }}
                                    transition={spring}
                                >
                                    {pages.map((pageBooks, pageIndex) => (
                                        <Box
                                            key={pageBooks[0]._id}
                                            inert={pageIndex !== currentPage}
                                            sx={{
                                                display: "grid",
                                                width: "100%",
                                                flexShrink: 0,
                                                gridAutoRows: 160,
                                                gap: 1,
                                                gridTemplateColumns: `repeat(${slidesToShow}, minmax(0, 1fr))`,
                                            }}
                                        >
                                            {pageBooks.map((book) => (
                                                <Box
                                                    key={book._id}
                                                    sx={{ display: "flex", justifyContent: "center", height: 160 }}
                                                >
                                                    <ButtonBase
                                                        disableRipple
                                                        aria-label={`Remove ${book.title} from your shelf`}
                                                        onClick={() => removeBook(book._id)}
                                                        sx={{ position: "relative", mr: 1, mt: 1, borderRadius: 1 }}
                                                    >
                                                        <Book3D src={book.image} {...COVER_SIZE} tilt={18} />
                                                        {/* The corner icon shows what a click does; the whole book is the button. */}
                                                        <Box component="img" src={remove} alt="" sx={REMOVE_SX} />
                                                    </ButtonBase>
                                                </Box>
                                            ))}
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    )}
                </Paper>
                <Stack spacing={1.5} sx={{ width: "100%", alignItems: "center", justifyContent: "center" }}>
                    <Typography variant="body2" align="center">
                        You will be able to download it as a PDF and/or share it on your LinkedIn.
                    </Typography>
                    <Stack direction="row" spacing={2}>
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
                    </Stack>
                    {isPdfOpen && (
                        <Suspense fallback={null}>
                            <PDFModal open onClose={() => setIsPdfOpen(false)} />
                        </Suspense>
                    )}
                </Stack>
            </Stack>
        </Paper>
    );
}
