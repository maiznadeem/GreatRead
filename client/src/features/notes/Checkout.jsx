import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { purchaseBooksAPI } from "../../api/client";
import { useNotes } from "./NotesContext";
import Book3D from "../../components/Book3D";
import ConfirmDialog from "../../components/ConfirmDialog";
import pdf from "../../assets/links/PDF.png";
import word from "../../assets/links/Word.png";

// Download links are signed for one hour.
const LINK_LIFETIME_MS = 60 * 60 * 1000;

const SHELF_SX = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: { xs: "100%", sm: 384 },
    minHeight: 500,
};
const PICKED_LIST_SX = {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 2,
    height: 500,
    my: 4,
    px: 2,
    py: 0,
    listStyle: "none",
    overflowY: "auto",
    scrollbarWidth: "thin",
};
const PICKED_BOOK_SX = { display: "block", "&:not(:disabled):hover": { opacity: 0.8 } };
const ACTION_SX = { width: 192 };
const ICON_SX = { width: 24, height: 24 };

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
    const categoryCount = plan.maxCategories;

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

    return (
        <Stack sx={{ my: 10, gap: 5, alignItems: "center", justifyContent: "center", flexDirection: { xs: "column", lg: "row" } }}>
            <Paper variant="surface" sx={SHELF_SX}>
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
                                    <Book3D src={book.image} width={128} height={192} tilt={18} />
                                </ButtonBase>
                            </li>
                        ))}
                    </Box>
                ) : (
                    <Typography>
                        Select books from{" "}
                        <Link component="button" type="button" underline="always" onClick={handleBelowClick} sx={{ fontWeight: 600, verticalAlign: "baseline" }}>
                            below
                        </Link>
                    </Typography>
                )}
            </Paper>
            <Stack spacing={1} sx={{ alignItems: { xs: "center", sm: "flex-start" }, textAlign: { xs: "center", sm: "left" } }}>
                <Typography>
                    {hasDownloads
                        ? "Please download the notes in your desired format by clicking the button below."
                        : `Hi, you have ${booksLeft} ${booksLeft === 1 ? "book" : "books"} left to choose from ${
                              Number.isFinite(categoryCount) ? categoryCount : "any"
                          } ${categoryCount === 1 || !Number.isFinite(categoryCount) ? "category" : "categories"}`}
                </Typography>

                {hasDownloads && (
                    <Stack sx={{ flexDirection: { xs: "column", sm: "row" }, gap: 1 }}>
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
                    disabled={(notesBooks.length < plan.books && !hasDownloads) || urlsLoading}
                    onClick={handlePurchase}
                    startIcon={urlsLoading ? <CircularProgress size={20} color="inherit" /> : null}
                    sx={ACTION_SX}
                >
                    {hasDownloads ? "Purchase more" : "Purchase"}
                </Button>
                {purchaseError && (
                    <Typography role="alert" color="error">
                        {purchaseError}
                    </Typography>
                )}
                <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 320 }}>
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
                {hasDownloads && <Typography>Warning: Select purchase more if you have downloaded previous documents.</Typography>}
            </Stack>
            <ConfirmDialog
                open={clearOpen}
                title="Confirmation"
                confirmLabel="Clear"
                cancelLabel="Cancel"
                onConfirm={handleClear}
                onClose={() => setClearOpen(false)}
            >
                Make sure previous documents were downloaded. Are you sure you want to clear your previous purchase?
            </ConfirmDialog>
            <ConfirmDialog open={expireOpen} title="Warning" confirmLabel="OK" onConfirm={() => setExpireOpen(false)} onClose={() => setExpireOpen(false)}>
                The documents were expired. Please make another purchase.
            </ConfirmDialog>
        </Stack>
    );
}
