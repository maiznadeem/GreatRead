import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { purchaseBooksAPI } from "../../api/client";
import { useNotes } from "./NotesContext";
import Book3D from "../../components/Book3D";
import { CAN_HOVER } from "../../theme/media";
import ConfirmDialog from "../../components/ConfirmDialog";
import pdf from "../../assets/links/PDF.png";
import word from "../../assets/links/Word.png";

// Download links are signed for one hour.
const LINK_LIFETIME_MS = 60 * 60 * 1000;

const PICKED_BOOK = { width: 88, height: 134 };
// Phones: one row that scrolls sideways. From sm: a grid that scrolls down when it fills up.
const PICKED_LIST_SX = {
    m: 0,
    p: 0,
    pt: 1.5,
    pb: 2,
    listStyle: "none",
    display: "grid",
    gap: 2.5,
    gridAutoFlow: { xs: "column", sm: "row" },
    gridAutoColumns: { xs: PICKED_BOOK.width },
    gridTemplateColumns: { sm: `repeat(auto-fill, minmax(${PICKED_BOOK.width}px, 1fr))` },
    justifyItems: "center",
    overflowX: { xs: "auto", sm: "visible" },
    overflowY: { sm: "auto" },
    maxHeight: { sm: 360 },
};
const PICKED_BOOK_SX = { display: "block", borderRadius: 1, [CAN_HOVER]: { "&:not(:disabled):hover": { opacity: 0.8 } } };
const ACTION_SX = { width: { xs: "100%", sm: 220 } };
const ICON_SX = { width: 24, height: 24 };

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

function scopeLabel(plan) {
    if (!Number.isFinite(plan.maxCategories)) return "any category";
    return plan.maxCategories === 1 ? "your category" : "your categories";
}

// The buyer's picked books, the purchase button and, after payment, the download buttons.
export default function Checkout() {
    const {
        previewOptions,
        planId,
        plan,
        notesBooks,
        toggleBook,
        urls,
        hasDownloads,
        urlsLoading,
        setUrlsLoading,
        notesCategories,
        isLocked,
        clearPurchase,
    } = useNotes();
    const [clearOpen, setClearOpen] = useState(false);
    const [expireOpen, setExpireOpen] = useState(false);
    const [purchaseError, setPurchaseError] = useState("");

    const booksLeft = plan.books - notesBooks.length;

    const handleClear = () => {
        setClearOpen(false);
        clearPurchase();
    };

    const handleBelowClick = () =>
        document.getElementById("notessection")?.scrollIntoView({ behavior: "smooth", block: "start" });

    const handlePurchase = async () => {
        if (hasDownloads) {
            setClearOpen(true);
            return;
        }
        setUrlsLoading(true);
        setPurchaseError("");
        try {
            const response = await purchaseBooksAPI(previewOptions, notesBooks, planId, notesCategories);
            if (!response?.url) {
                throw new Error("We couldn't start checkout. Please try again.");
            }
            window.location.href = response.url;
        } catch (error) {
            console.error("Error starting checkout:", error);
            setPurchaseError(
                error.status === 400 || error.status === 429
                    ? error.message
                    : "We couldn't start checkout. Please try again."
            );
            setUrlsLoading(false);
        }
    };

    const handleDownload = (index) => {
        // timeCreated is urlsGeneratedAt (falling back to createdAt).
        const generatedAt = new Date(urls?.timeCreated).getTime();
        const isExpired = Number.isNaN(generatedAt) || Date.now() - generatedAt > LINK_LIFETIME_MS;

        if (hasDownloads && !isExpired) {
            const link = document.createElement("a");
            link.href = urls.address[index];
            link.target = "_blank";
            link.download = `Notes${index === 0 ? ".docx" : ".pdf"}`;
            link.click();
        } else {
            clearPurchase();
            setExpireOpen(true);
        }
    };

    const status = hasDownloads
        ? "Your notes are ready to download."
        : booksLeft > 0
          ? `Choose ${plural(booksLeft, "more book")} from ${scopeLabel(plan)}.`
          : "All books chosen. Purchase to get your notes.";

    return (
        <Box
            component="section"
            aria-labelledby="selection-title"
            sx={{
                width: "100%",
                maxWidth: 1100,
                mx: "auto",
                my: { xs: 4, sm: 8 },
                display: "grid",
                gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.4fr) minmax(0, 1fr)" },
                gap: { xs: 3, lg: 5 },
                alignItems: "start",
            }}
        >
            <Paper variant="surface" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", gap: 2 }}>
                    <Typography id="selection-title" variant="h4" component="h2">
                        Your selection
                    </Typography>
                    <Typography variant="subtitle2" color="text.secondary">
                        {notesBooks.length} of {plan.books}
                    </Typography>
                </Stack>
                <LinearProgress
                    variant="determinate"
                    value={Math.min(100, (notesBooks.length / plan.books) * 100)}
                    aria-label="Books chosen"
                    sx={{ mt: 1.5, mb: 2, height: 6, borderRadius: 3, bgcolor: "surface.dark" }}
                />
                {notesBooks.length ? (
                    <Box component="ul" sx={PICKED_LIST_SX}>
                        {notesBooks.map((book) => (
                            <li key={book._id}>
                                <ButtonBase
                                    disabled={isLocked}
                                    onClick={() => toggleBook(book)}
                                    aria-label={isLocked ? book.title : `Remove ${book.title} from your list`}
                                    sx={PICKED_BOOK_SX}
                                >
                                    <Book3D src={book.image} {...PICKED_BOOK} tilt={18} />
                                </ButtonBase>
                            </li>
                        ))}
                    </Box>
                ) : (
                    <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center", py: { xs: 3, sm: 6 } }}>
                        <Typography color="text.secondary">No books yet. Pick them from the list below.</Typography>
                        <Button variant="outlined" onClick={handleBelowClick}>
                            Browse books
                        </Button>
                    </Stack>
                )}
                {notesBooks.length > 0 && !isLocked && (
                    <Typography variant="caption" color="text.secondary">
                        Select a book to remove it.
                    </Typography>
                )}
            </Paper>

            <Stack spacing={2} sx={{ alignItems: { xs: "stretch", sm: "flex-start" }, pt: { lg: 2 } }}>
                <Typography variant="subtitle1" role="status">
                    {status}
                </Typography>

                {hasDownloads && (
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                        <Button
                            variant="contained"
                            color="surface"
                            onClick={() => handleDownload(0)}
                            startIcon={<Box component="img" src={word} alt="" sx={ICON_SX} />}
                            sx={ACTION_SX}
                        >
                            Download Word
                        </Button>
                        <Button
                            variant="contained"
                            color="surface"
                            onClick={() => handleDownload(1)}
                            startIcon={<Box component="img" src={pdf} alt="" sx={ICON_SX} />}
                            sx={ACTION_SX}
                        >
                            Download PDF
                        </Button>
                    </Stack>
                )}

                <Button
                    variant="contained"
                    color="accent"
                    size="large"
                    disabled={(notesBooks.length < plan.books && !hasDownloads) || urlsLoading}
                    onClick={handlePurchase}
                    startIcon={urlsLoading ? <CircularProgress size={20} color="inherit" /> : null}
                    sx={ACTION_SX}
                >
                    {hasDownloads ? "Start a new purchase" : `Purchase for ${plan.price}`}
                </Button>
                {purchaseError && (
                    <Typography role="alert" color="error">
                        {purchaseError}
                    </Typography>
                )}
                {hasDownloads && (
                    <Typography variant="body2" color="text.secondary">
                        Download your notes first: starting a new purchase clears them.
                    </Typography>
                )}
                <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 340 }}>
                    This site is protected by reCAPTCHA and the Google{" "}
                    <Link href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" underline="always">
                        Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link href="https://policies.google.com/terms" target="_blank" rel="noreferrer" underline="always">
                        Terms of Service
                    </Link>{" "}
                    apply.
                </Typography>
            </Stack>
            <ConfirmDialog
                open={clearOpen}
                title="Start a new purchase?"
                confirmLabel="Clear and start again"
                cancelLabel="Keep my notes"
                onConfirm={handleClear}
                onClose={() => setClearOpen(false)}
            >
                This clears your current notes and books. Download them first if you haven&apos;t yet.
            </ConfirmDialog>
            <ConfirmDialog open={expireOpen} title="Download links expired" confirmLabel="OK" onConfirm={() => setExpireOpen(false)} onClose={() => setExpireOpen(false)}>
                Download links last one hour. Make a new purchase to get your notes again.
            </ConfirmDialog>
        </Box>
    );
}
