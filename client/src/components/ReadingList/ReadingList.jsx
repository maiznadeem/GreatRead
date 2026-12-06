import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import IconButton from "@mui/material/IconButton";
import ClearIcon from "@mui/icons-material/Clear";
import { useReadingList } from "../../context/ReadingListContext";
import ReadingListForm from "./ReadingListForm";
import Shelf from "./Shelf";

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
        <motion.section
            ref={sectionRef}
            id="readinglistsection"
            aria-label="Reading list"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
                opacity: 1,
                scale: 1,
                transition: {
                    opacity: { type: "spring", stiffness: 100, damping: 20 },
                    scale: { type: "spring", stiffness: 180, damping: 12 },
                },
            }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            className={`relative mx-auto mt-10 flex w-full flex-col items-center rounded-xl shadow-xl sm:mt-20 ${
                details ? "max-w-[680px]" : "max-w-[600px]"
            }`}
        >
            <IconButton
                aria-label="Close reading list"
                onClick={close}
                sx={{ position: "absolute", top: 8, right: 8, zIndex: 1, color: "text.primary" }}
            >
                <ClearIcon />
            </IconButton>
            {details ? <Shelf /> : <ReadingListForm />}
        </motion.section>
    );
}
