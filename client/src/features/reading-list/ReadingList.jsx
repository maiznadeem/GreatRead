import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ClearIcon from "@mui/icons-material/Clear";
import { useReadingList } from "./ReadingListContext";
import ReadingListForm from "./ReadingListForm";
import Shelf from "./Shelf";

const ENTER = {
    opacity: 1,
    scale: 1,
    transition: {
        opacity: { type: "spring", stiffness: 100, damping: 20 },
        scale: { type: "spring", stiffness: 180, damping: 12 },
    },
};
const HIDDEN = { opacity: 0, scale: 0.8 };
const EXIT = { ...HIDDEN, transition: { duration: 0.2 } };

const CLOSE_SX = { position: "absolute", top: 8, right: 8, zIndex: 1, color: "text.primary" };

/** The reading-list panel on the home page. Render it inside <AnimatePresence> so it can animate out. */
export default function ReadingList() {
    const { details, close, takeScrollRequest } = useReadingList();
    const sectionRef = useRef(null);

    useEffect(() => {
        if (!takeScrollRequest()) return undefined;
        // Wait a frame: arriving from another page, Layout's scroll-to-top runs after this effect.
        const frame = requestAnimationFrame(() =>
            sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
        );
        return () => cancelAnimationFrame(frame);
    }, [takeScrollRequest]);

    return (
        <Box
            component={motion.section}
            ref={sectionRef}
            id="readinglistsection"
            aria-label="Reading list"
            initial={HIDDEN}
            animate={ENTER}
            exit={EXIT}
            sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
                maxWidth: details ? 680 : 600,
                mx: "auto",
                mt: { xs: 5, sm: 10 },
            }}
        >
            <IconButton aria-label="Close reading list" onClick={close} sx={CLOSE_SX}>
                <ClearIcon />
            </IconButton>
            {details ? <Shelf /> : <ReadingListForm />}
        </Box>
    );
}
