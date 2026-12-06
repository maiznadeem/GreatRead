import { useState } from "react";
import { AnimatePresence } from "motion/react";
import Fab from "@mui/material/Fab";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";

import Banner from "../components/Banner/Banner";
import Books from "../components/Books/Books";
import ReadingList from "../components/ReadingList/ReadingList";
import ReadingListModal from "../components/ReadingList/ReadingListModal";
import { useReadingList } from "../context/ReadingListContext";

export default function HomePage() {
    const { isOpen, details } = useReadingList();
    const [shelfOpen, setShelfOpen] = useState(false);
    // Picking a top pick searches the catalogue for it; the key remounts the list with that search.
    const [catalogue, setCatalogue] = useState({ key: 0, search: "" });

    const handleSelectTopPick = (book) => {
        setCatalogue((current) => ({ key: current.key + 1, search: book.title }));
        // The list container stays mounted at the same spot while it reloads, so scroll now.
        document.getElementById("booksection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <div className="px-4 pt-2 sm:px-8 sm:pt-6">
            <Banner onSelectTopPick={handleSelectTopPick} />
            <AnimatePresence>{isOpen && <ReadingList key="reading-list" />}</AnimatePresence>
            <Books key={catalogue.key} initialSearch={catalogue.search} />
            {isOpen && details && (
                <>
                    <Fab
                        color="primary"
                        aria-label="Show your shelf"
                        onClick={() => setShelfOpen(true)}
                        sx={{ position: "fixed", right: 20, bottom: 20, width: 60, height: 60 }}
                    >
                        <AutoStoriesIcon />
                    </Fab>
                    <ReadingListModal open={shelfOpen} onClose={() => setShelfOpen(false)} />
                </>
            )}
        </div>
    );
}
