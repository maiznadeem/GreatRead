import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import Book3D from "../../components/Book3D";

const BOOK = { width: 136, height: 208 };
const STAGE_HEIGHT = 270;
// Where the books stand: the top of the shelf, measured from the bottom of the stage.
const SHELF_TOP = 34;
const AUTOPLAY_MS = 4500;
const PAUSE_AFTER_INTERACTION_MS = 6000;
const SWIPE_PX = 40;
const MAX_POINTER_TILT = 14;

const SPRING = { type: "spring", stiffness: 170, damping: 20 };
const POP = { type: "spring", stiffness: 420, damping: 14 };

// Distance from the front book, wrapped so the showcase loops (-1 is left, 1 is right).
function offsetFrom(index, active, total) {
    const half = Math.floor(total / 2);
    let offset = index - active;
    if (offset > half) offset -= total;
    if (offset < -half) offset += total;
    return offset;
}

// The front book stands forward and square on; the others angle in from the sides, further back.
function placement(offset) {
    if (offset === 0) return { x: 0, z: 50, rotateY: 0, scale: 1, opacity: 1 };
    return { x: offset * 92, z: -60, rotateY: offset * -32, scale: 0.8, opacity: 0.9 };
}

// The ranking badge on the book's outer top corner: #1, #2, #3. It pops when its book comes to the front.
function RankBadge({ rank, offset }) {
    const front = offset === 0;
    return (
        <Box
            component={motion.div}
            initial={false}
            animate={{ scale: front ? 1.15 : 0.85, rotate: front ? -8 : 0 }}
            transition={POP}
            aria-hidden="true"
            sx={(theme) => ({
                position: "absolute",
                top: -14,
                // Right-hand books wear it on the right, so the front book never hides it.
                ...(offset > 0 ? { right: -14 } : { left: -14 }),
                zIndex: 1,
                width: 40,
                height: 40,
                display: "grid",
                placeItems: "center",
                borderRadius: "50%",
                bgcolor: "accent.main",
                color: "accent.contrastText",
                border: `3px solid ${theme.vars.palette.background.paper}`,
                boxShadow: theme.shadows[6],
                ...theme.typography.subtitle2,
                fontWeight: 800,
            })}
        >
            #{rank}
        </Box>
    );
}

// The wooden shelf the books stand on.
function Shelf() {
    return (
        <Box
            aria-hidden="true"
            sx={(theme) => ({
                position: "absolute",
                left: "4%",
                right: "4%",
                bottom: SHELF_TOP - 14,
                height: 14,
                borderRadius: "4px",
                background: `linear-gradient(180deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 45%, ${theme.palette.primary.dark} 100%)`,
                boxShadow: `0 10px 18px ${alpha(theme.palette.common.black, 0.3)}`,
                // The shelf's top surface, seen at an angle.
                "&::before": {
                    content: '""',
                    position: "absolute",
                    left: 6,
                    right: 6,
                    bottom: "100%",
                    height: 10,
                    background: `linear-gradient(180deg, ${alpha(theme.palette.primary.dark, 0.25)}, ${theme.palette.primary.light})`,
                    clipPath: "polygon(4% 0, 96% 0, 100% 100%, 0 100%)",
                },
            })}
        />
    );
}

/**
 * This month's top picks as a small 3D showcase: the books stand on a shelf, the front one
 * floats and tilts towards the pointer, and each wears its rank. Swipe, use the arrow keys,
 * the dots, or click a side book to turn the showcase; clicking the front book calls `onSelect(book)`.
 */
export default function TopPicksShowcase({ books, onSelect }) {
    const total = books.length;
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    // Counts the reader's turns; each one restarts the autoplay after a pause.
    const [interactions, setInteractions] = useState(0);
    const dragged = useRef(false);

    // Pointer tilt for the front book.
    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const tiltY = useSpring(pointerX, { stiffness: 150, damping: 15 });
    const tiltX = useSpring(pointerY, { stiffness: 150, damping: 15 });

    useEffect(() => {
        if (total < 2) return undefined;
        let timer;
        const start = setTimeout(
            () => {
                timer = setInterval(() => setActive((current) => (current + 1) % total), AUTOPLAY_MS);
            },
            interactions > 0 ? PAUSE_AFTER_INTERACTION_MS : 0
        );
        return () => {
            clearTimeout(start);
            clearInterval(timer);
        };
    }, [total, interactions]);

    const show = (index) => {
        setActive(((index % total) + total) % total);
        setInteractions((count) => count + 1);
    };

    const handleBookClick = (index) => {
        if (dragged.current) return;
        if (index === active) onSelect(books[index]);
        else show(index);
    };

    const handlePointerMove = (event) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        pointerX.set(((event.clientX - box.left) / box.width - 0.5) * 2 * MAX_POINTER_TILT);
        pointerY.set(-((event.clientY - box.top) / box.height - 0.5) * 2 * MAX_POINTER_TILT);
    };

    const resetPointer = () => {
        pointerX.set(0);
        pointerY.set(0);
    };

    const handleKeyDown = (event) => {
        if (event.key === "ArrowLeft") show(active - 1);
        if (event.key === "ArrowRight") show(active + 1);
    };

    const front = books[active];

    return (
        <Stack spacing={1.5} sx={{ width: "100%", alignItems: "center" }}>
            <Box
                component={motion.div}
                role="group"
                aria-roledescription="carousel"
                aria-label="This month's top picks"
                onKeyDown={handleKeyDown}
                onPointerMove={handlePointerMove}
                onPointerLeave={resetPointer}
                drag={total > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                dragSnapToOrigin
                onDragStart={() => {
                    dragged.current = true;
                }}
                onDragEnd={(_, info) => {
                    if (info.offset.x <= -SWIPE_PX) show(active + 1);
                    else if (info.offset.x >= SWIPE_PX) show(active - 1);
                    // Let the click that ends a drag pass without selecting a book.
                    setTimeout(() => {
                        dragged.current = false;
                    }, 0);
                }}
                sx={{
                    position: "relative",
                    width: "100%",
                    maxWidth: 340,
                    height: STAGE_HEIGHT,
                    perspective: 1100,
                    touchAction: "pan-y",
                    cursor: total > 1 ? "grab" : "default",
                    "&:active": { cursor: total > 1 ? "grabbing" : "default" },
                }}
            >
                <Shelf />
                <Box sx={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
                    {books.map((book, index) => {
                        const offset = offsetFrom(index, active, total);
                        const isFront = offset === 0;
                        return (
                            <Box
                                key={book._id}
                                component={motion.div}
                                initial={false}
                                animate={placement(offset)}
                                transition={SPRING}
                                style={{ zIndex: 10 - Math.abs(offset) }}
                                sx={{
                                    position: "absolute",
                                    left: `calc(50% - ${BOOK.width / 2}px)`,
                                    bottom: SHELF_TOP,
                                    width: BOOK.width,
                                    height: BOOK.height,
                                    transformOrigin: "bottom center",
                                }}
                            >
                                <Box
                                    component={motion.div}
                                    // The front book bobs gently and leans towards the pointer.
                                    animate={isFront && !reduceMotion ? { y: [0, -10, 0] } : { y: 0 }}
                                    transition={isFront ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : SPRING}
                                    style={isFront ? { rotateX: tiltX, rotateY: tiltY } : undefined}
                                    sx={{ position: "relative", width: "100%", height: "100%" }}
                                >
                                    <RankBadge rank={index + 1} offset={offset} />
                                    <ButtonBase
                                        disableRipple
                                        onClick={() => handleBookClick(index)}
                                        aria-label={
                                            isFront ? `Number ${index + 1}: ${book.title}. Find it in the books below` : `Show number ${index + 1}: ${book.title}`
                                        }
                                        tabIndex={isFront ? 0 : -1}
                                        sx={{ display: "block", borderRadius: 1 }}
                                    >
                                        <Book3D src={book.image} {...BOOK} tilt={isFront ? 16 : 22} interactive={false} imageLoading="eager" />
                                    </ButtonBase>
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            </Box>

            {/* The front pick's title, and dots to jump between picks. */}
            <Box sx={{ minHeight: 44, width: "100%", maxWidth: 300 }}>
                <AnimatePresence mode="wait" initial={false}>
                    <Typography
                        key={front._id}
                        component={motion.p}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        variant="subtitle2"
                        color="text.secondary"
                        aria-live="polite"
                        sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                    >
                        {front.title}
                    </Typography>
                </AnimatePresence>
            </Box>
            <Stack direction="row" spacing={1}>
                {books.map((book, index) => (
                    <ButtonBase
                        key={book._id}
                        onClick={() => show(index)}
                        aria-label={`Show number ${index + 1}: ${book.title}`}
                        aria-current={index === active ? "true" : undefined}
                        sx={{
                            width: index === active ? 22 : 8,
                            height: 8,
                            borderRadius: 4,
                            bgcolor: index === active ? "primary.main" : "divider",
                            transition: (theme) => theme.transitions.create(["width", "background-color"]),
                        }}
                    />
                ))}
            </Stack>
        </Stack>
    );
}

export function TopPicksShowcaseSkeleton() {
    return (
        <Stack spacing={1.5} sx={{ width: "100%", alignItems: "center" }} aria-hidden="true">
            <Box sx={{ position: "relative", width: "100%", maxWidth: 340, height: STAGE_HEIGHT, perspective: 1100 }}>
                <Shelf />
                {[-1, 1, 0].map((offset) => {
                    const { x, scale, rotateY } = placement(offset);
                    return (
                        <Box
                            key={offset}
                            sx={{
                                position: "absolute",
                                left: `calc(50% - ${BOOK.width / 2}px)`,
                                bottom: SHELF_TOP,
                                transformOrigin: "bottom center",
                                transform: `translateX(${x}px) rotateY(${rotateY}deg) scale(${scale})`,
                                zIndex: offset === 0 ? 2 : 1,
                            }}
                        >
                            <Book3D loading {...BOOK} tilt={offset === 0 ? 16 : 22} interactive={false} />
                        </Box>
                    );
                })}
            </Box>
            <Box sx={{ minHeight: 44 }} />
            <Box sx={{ height: 8 }} />
        </Stack>
    );
}
