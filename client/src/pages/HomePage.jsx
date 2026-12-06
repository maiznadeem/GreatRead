import { useState } from "react";
import { AnimatePresence } from "motion/react";
import Box from "@mui/material/Box";
import Fab from "@mui/material/Fab";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";

import Banner from "../features/home/Banner";
import HomeCatalogue from "../features/home/HomeCatalogue";
import ReadingList from "../features/reading-list/ReadingList";
import ReadingListModal from "../features/reading-list/ReadingListModal";
import { useReadingList } from "../features/reading-list/ReadingListContext";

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
        <Box sx={{ px: { xs: 2, sm: 4 }, pt: { xs: 1, sm: 3 } }}>
            <Banner onSelectTopPick={handleSelectTopPick} />
            <AnimatePresence>{isOpen && <ReadingList key="reading-list" />}</AnimatePresence>
            <HomeCatalogue key={catalogue.key} initialSearch={catalogue.search} />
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
        </Box>
    );
}
