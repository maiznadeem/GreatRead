import { useState } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import { purchaseBooksAPI } from "../../utils/api";
import { useNotes } from "../../context/NotesContext";
import CoverImage from "../ui/CoverImage";
import ConfirmDialog from "../ui/ConfirmDialog";
import pdf from "../../assets/links/PDF.png";
import word from "../../assets/links/Word.png";

// Download links are signed for one hour.
const LINK_LIFETIME_MS = 60 * 60 * 1000;

const Slab = () => {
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
        <div className="my-20 flex flex-col items-center justify-center gap-10 custmd:flex-row">
            <div className="flex w-full items-center justify-center rounded-2xl bg-surface shadow-xl sm:w-96">
                {notesBooks.length ? (
                    <ul className="scrollbar-themed my-8 grid h-[500px] grid-cols-2 gap-4 overflow-y-auto px-4">
                        {notesBooks.map((book) => (
                            <li key={book._id}>
                                <button
                                    type="button"
                                    disabled={isLocked}
                                    onClick={() => toggleBook(book)}
                                    aria-label={isLocked ? book.title : `Remove ${book.title} from your list`}
                                    className="block rounded-lg shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary enabled:cursor-pointer enabled:hover:opacity-80"
                                >
                                    <CoverImage src={book.image} alt="" className="h-48 w-32 rounded-lg" />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex h-[500px] items-center justify-center">
                        <p>
                            Select books from{" "}
                            <button type="button" className="font-semibold underline" onClick={handleBelowClick}>
                                below
                            </button>
                        </p>
                    </div>
                )}
            </div>
            <div className="flex flex-col items-center justify-center gap-2 text-center sm:items-start sm:text-left">
                <p>
                    {hasDownloads
                        ? "Please download the notes in your desired format by clicking the button below."
                        : `Hi, you have ${booksLeft} ${booksLeft === 1 ? "book" : "books"} left to choose from ${
                              Number.isFinite(categoryCount) ? categoryCount : "any"
                          } ${categoryCount === 1 || !Number.isFinite(categoryCount) ? "category" : "categories"}`}
                </p>

                {hasDownloads && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Button className="w-48" variant="contained" color="surface" onClick={() => handleDownload(0)}>
                            <img src={word} alt="" className="mr-2 h-6 w-6" />
                            Download Word
                        </Button>
                        <Button className="w-48" variant="contained" color="surface" onClick={() => handleDownload(1)}>
                            <img src={pdf} alt="" className="mr-2 h-6 w-6" />
                            Download PDF
                        </Button>
                    </div>
                )}

                <Button
                    className="w-48"
                    variant="contained"
                    color="accent"
                    disabled={(notesBooks.length < plan.books && !hasDownloads) || urlsLoading}
                    onClick={handlePurchase}
                    startIcon={urlsLoading ? <CircularProgress size={20} color="inherit" /> : null}
                >
                    {hasDownloads ? "Purchase more" : "Purchase"}
                </Button>
                {purchaseError && (
                    <p role="alert" className="text-danger">
                        {purchaseError}
                    </p>
                )}
                <p className="max-w-xs text-xs text-muted">
                    This site is protected by reCAPTCHA and the Google{" "}
                    <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">
                        Privacy Policy
                    </a>{" "}
                    and{" "}
                    <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="underline">
                        Terms of Service
                    </a>{" "}
                    apply.
                </p>
                {hasDownloads && <p>Warning: Select purchase more if you have downloaded previous documents.</p>}
            </div>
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
        </div>
    );
};

export default Slab;
