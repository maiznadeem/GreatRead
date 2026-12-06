import { useEffect, useRef, useState } from "react";
import {
    AnimatePresence,
    animate,
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useSpring,
    useTransform,
} from "motion/react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import Book3D from "../../components/Book3D";

/*
 * The scene: books stand in a small ring on a wooden shelf in a bookcase niche, seen from a
 * little above. The ring's position is one continuous number (`position`): 0 puts the first book
 * in front, 1 the second, and so on. Swiping moves it under the finger, letting go snaps it to the
 * nearest book with the swipe's momentum, and autoplay steps it along.
 */
const BOOK = { width: 110, height: 168 };
const RING_RADIUS = 84;
const FRONT_Z = 36;
const STAGE_HEIGHT = 286;
const FLOOR_Y = 236;
const SHELF = { width: 340, frontZ: 70, depth: 210, lip: 16 };
const PX_PER_BOOK = 120;
// A swipe counts once it has moved this many books, or is this fast (books per second).
const SWIPE_BOOKS = 0.15;
const SWIPE_SPEED = 2.5;
const AUTOPLAY_MS = 4500;
const RESUME_AFTER_MS = 6000;
const MAX_SCENE_TILT = 7;
const SNAP = { type: "spring", stiffness: 190, damping: 26 };

const mod = (value, n) => ((value % n) + n) % n;
// A book's place in the ring relative to the front, in books: 0 front, ±1 beside it, ±n/2 behind.
const ringOffset = (index, position, total) => {
    const offset = mod(index - position, total);
    return offset > total / 2 ? offset - total : offset;
};

// Wood: a fine grain over a tone that darkens towards the back of the shelf.
function wood(theme) {
    const { wood: tones, common } = theme.palette;
    return {
        grain: `repeating-linear-gradient(92deg, ${alpha(common.black, 0.07)} 0 2px, transparent 2px 11px, ${alpha(common.white, 0.05)} 11px 13px, transparent 13px 23px)`,
        top: `linear-gradient(180deg, ${tones.dark}, ${tones.main} 40%, ${tones.light})`,
        lip: `linear-gradient(180deg, ${tones.light}, ${tones.main} 55%, ${tones.dark})`,
    };
}

// The niche: a back wall in shadow, the shelf's top surface and its front lip, all in the 3D scene.
function Bookcase() {
    const backZ = SHELF.frontZ - SHELF.depth;
    return (
        <>
            <Box
                aria-hidden="true"
                sx={(theme) => ({
                    position: "absolute",
                    left: -SHELF.width / 2,
                    top: -FLOOR_Y,
                    width: SHELF.width,
                    height: FLOOR_Y,
                    transform: `translateZ(${backZ}px)`,
                    background: `linear-gradient(0deg, ${alpha(theme.palette.wood.dark, 0.55)}, ${alpha(theme.palette.wood.dark, 0.12)} 70%, transparent)`,
                })}
            />
            <Box
                aria-hidden="true"
                sx={(theme) => ({
                    position: "absolute",
                    left: -SHELF.width / 2,
                    top: 0,
                    width: SHELF.width,
                    height: SHELF.depth,
                    transformOrigin: "top center",
                    transform: `translateZ(${backZ}px) rotateX(90deg)`,
                    background: `${wood(theme).grain}, ${wood(theme).top}`,
                })}
            />
            <Box
                aria-hidden="true"
                sx={(theme) => ({
                    position: "absolute",
                    left: -SHELF.width / 2,
                    top: 0,
                    width: SHELF.width,
                    height: SHELF.lip,
                    borderRadius: "0 0 3px 3px",
                    transform: `translateZ(${SHELF.frontZ}px)`,
                    background: `${wood(theme).grain}, ${wood(theme).lip}`,
                    boxShadow: `0 12px 18px ${alpha(theme.palette.common.black, 0.28)}`,
                })}
            />
        </>
    );
}

// The rank, as a ribbon tab hanging from the top of the cover.
function RankRibbon({ rank }) {
    return (
        <Box
            aria-hidden="true"
            sx={(theme) => ({
                position: "absolute",
                top: 0,
                right: "12%",
                width: 26,
                height: 40,
                pt: 0.5,
                textAlign: "center",
                bgcolor: "accent.main",
                color: "accent.contrastText",
                ...theme.typography.caption,
                fontWeight: 800,
                clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)",
                filter: `drop-shadow(0 2px 2px ${alpha(theme.palette.common.black, 0.3)})`,
            })}
        >
            #{rank}
        </Box>
    );
}

function BookSlot({ book, index, total, position, isFront, float, onClick }) {
    const offset = useTransform(position, (value) => ringOffset(index, value, total));
    const angle = useTransform(offset, (value) => (value * 2 * Math.PI) / total);
    const x = useTransform(angle, (a) => RING_RADIUS * Math.sin(a));
    const z = useTransform(angle, (a) => RING_RADIUS * (Math.cos(a) - 1) + FRONT_Z);
    // Side books turn their covers in towards the front.
    const rotateY = useTransform(angle, (a) => -Math.sin(a) * 38);
    // Books further back sit in the niche's shade. (Opacity on the 3D slot itself would flatten it.)
    const shade = useTransform(angle, (a) => 0.5 * (1 - (Math.cos(a) + 1) / 2));

    return (
        <Box
            component={motion.div}
            style={{ x, z, rotateY }}
            sx={{ position: "absolute", left: -BOOK.width / 2, top: -BOOK.height, ...BOOK, transformStyle: "preserve-3d" }}
        >
            {/* The book's shadow on the shelf. */}
            <Box
                aria-hidden="true"
                sx={(theme) => ({
                    position: "absolute",
                    left: -8,
                    right: -8,
                    top: BOOK.height,
                    height: 44,
                    transformOrigin: "top center",
                    transform: "translateZ(-22px) rotateX(90deg)",
                    background: `radial-gradient(ellipse at center, ${alpha(theme.palette.common.black, 0.45)}, transparent 68%)`,
                })}
            />
            <Box
                component={motion.div}
                animate={isFront && float ? { y: [0, -9, 0] } : { y: 0 }}
                transition={isFront && float ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" } : SNAP}
                sx={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}
            >
                <ButtonBase
                    disableRipple
                    onClick={onClick}
                    tabIndex={isFront ? 0 : -1}
                    aria-label={isFront ? `Number ${index + 1}: ${book.title}. Find it in the books below` : `Show number ${index + 1}: ${book.title}`}
                    sx={{ display: "block", transformStyle: "preserve-3d", borderRadius: 1 }}
                >
                    <Book3D src={book.image} {...BOOK} tilt={0} inScene imageLoading="eager">
                        <RankRibbon rank={index + 1} />
                        <Box
                            component={motion.div}
                            aria-hidden="true"
                            style={{ opacity: shade }}
                            sx={{ position: "absolute", inset: 0, bgcolor: "common.black", pointerEvents: "none" }}
                        />
                    </Book3D>
                </ButtonBase>
            </Box>
        </Box>
    );
}

function Stage({ children, sceneRotateX, sceneRotateY, ...props }) {
    return (
        <Box
            {...props}
            sx={{
                position: "relative",
                width: "100%",
                maxWidth: 340,
                height: STAGE_HEIGHT,
                perspective: 900,
                // The camera looks down on the shelf a little.
                perspectiveOrigin: "50% 18%",
                // The bookcase niche is framed by the card; nothing pokes out of it on narrow screens.
                overflow: "hidden",
                borderRadius: 2,
                ...props.sx,
            }}
        >
            <Box
                component={motion.div}
                style={{ rotateX: sceneRotateX, rotateY: sceneRotateY }}
                sx={{ position: "absolute", left: "50%", top: FLOOR_Y, transformStyle: "preserve-3d" }}
            >
                <Bookcase />
                {children}
            </Box>
        </Box>
    );
}

/**
 * This month's top picks on a little bookshelf. Swipe or drag to turn the ring of books, use the
 * arrow keys or the dots, or click a side book; clicking the front book calls `onSelect(book)`.
 */
export default function TopPicksShowcase({ books, onSelect }) {
    const total = books.length;
    const reduceMotion = useReducedMotion();
    const position = useMotionValue(0);
    const [active, setActive] = useState(0);
    const [lastInteraction, setLastInteraction] = useState(0);
    const [hovering, setHovering] = useState(false);
    const panStart = useRef(0);
    const panned = useRef(false);

    // Mouse parallax: the whole bookcase leans a little towards the pointer.
    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const sceneRotateY = useSpring(pointerX, { stiffness: 120, damping: 18 });
    const sceneRotateX = useSpring(pointerY, { stiffness: 120, damping: 18 });

    useMotionValueEvent(position, "change", (value) => setActive(mod(Math.round(value), total)));

    const snapTo = (target, velocity = 0) => animate(position, target, { ...SNAP, velocity });

    // Turn to book `index` the short way round.
    const goTo = (index) => {
        const current = position.get();
        snapTo(current + ringOffset(index, current, total));
        setLastInteraction((count) => count + 1);
    };

    useEffect(() => {
        if (total < 2 || hovering) return undefined;
        let timer;
        const start = setTimeout(
            () => {
                timer = setInterval(() => snapTo(Math.round(position.get()) + 1), AUTOPLAY_MS);
            },
            lastInteraction > 0 ? RESUME_AFTER_MS : 0
        );
        return () => {
            clearTimeout(start);
            clearInterval(timer);
        };
        // snapTo only wraps `animate`; the effect restarts on interaction and hover.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [total, hovering, lastInteraction]);

    const handlePointerMove = (event) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        pointerX.set(((event.clientX - box.left) / box.width - 0.5) * 2 * MAX_SCENE_TILT);
        pointerY.set(-((event.clientY - box.top) / box.height - 0.5) * MAX_SCENE_TILT);
    };

    const handleBookClick = (index) => {
        if (panned.current) return;
        if (index === active) onSelect(books[index]);
        else goTo(index);
    };

    const front = books[active];

    return (
        <Stack spacing={1.5} sx={{ width: "100%", alignItems: "center" }}>
            <Stage
                component={motion.div}
                role="group"
                aria-roledescription="carousel"
                aria-label="This month's top picks"
                sceneRotateX={sceneRotateX}
                sceneRotateY={sceneRotateY}
                onKeyDown={(event) => {
                    if (event.key === "ArrowLeft") goTo(active - 1);
                    if (event.key === "ArrowRight") goTo(active + 1);
                }}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHovering(true)}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => {
                    setHovering(false);
                    pointerX.set(0);
                    pointerY.set(0);
                }}
                onPanStart={() => {
                    panned.current = true;
                    position.stop();
                    panStart.current = position.get();
                }}
                onPan={(_, info) => position.set(panStart.current - info.offset.x / PX_PER_BOOK)}
                onPanEnd={(_, info) => {
                    const start = Math.round(panStart.current);
                    const moved = position.get() - panStart.current;
                    const velocity = -info.velocity.x / PX_PER_BOOK;
                    // A swipe turns exactly one book in its direction (a short or slow nudge springs back);
                    // a long drag lands on whichever book is nearest.
                    let target = Math.round(position.get());
                    if (Math.abs(moved) < 1.2) {
                        const intended = Math.abs(moved) > SWIPE_BOOKS || Math.abs(velocity) > SWIPE_SPEED;
                        target = intended ? start + Math.sign(moved || velocity) : start;
                    }
                    snapTo(target, velocity);
                    setLastInteraction((count) => count + 1);
                    // The click that ends a swipe shouldn't select a book.
                    setTimeout(() => {
                        panned.current = false;
                    }, 0);
                }}
                // Vertical swipes still scroll the page; horizontal ones turn the shelf.
                sx={{ touchAction: "pan-y", cursor: total > 1 ? "grab" : "default", userSelect: "none", "&:active": { cursor: "grabbing" } }}
            >
                {books.map((book, index) => (
                    <BookSlot
                        key={book._id}
                        book={book}
                        index={index}
                        total={total}
                        position={position}
                        isFront={index === active}
                        float={!reduceMotion}
                        onClick={() => handleBookClick(index)}
                    />
                ))}
            </Stage>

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
            <Stack direction="row" spacing={0.5}>
                {books.map((book, index) => (
                    // A 24px target around each small dot, for fingers.
                    <ButtonBase
                        key={book._id}
                        onClick={() => goTo(index)}
                        aria-label={`Show number ${index + 1}: ${book.title}`}
                        aria-current={index === active ? "true" : undefined}
                        sx={{ width: index === active ? 36 : 24, height: 24, borderRadius: 3, transition: (theme) => theme.transitions.create("width") }}
                    >
                        <Box
                            sx={{
                                width: index === active ? 24 : 8,
                                height: 8,
                                borderRadius: 4,
                                bgcolor: index === active ? "primary.main" : "divider",
                                transition: (theme) => theme.transitions.create(["width", "background-color"]),
                            }}
                        />
                    </ButtonBase>
                ))}
            </Stack>
        </Stack>
    );
}

export function TopPicksShowcaseSkeleton() {
    return (
        <Stack spacing={1.5} sx={{ width: "100%", alignItems: "center" }} aria-hidden="true">
            <Stage>
                {[-1, 1, 0].map((offset) => {
                    const angle = (offset * 2 * Math.PI) / 3;
                    return (
                        <Box
                            key={offset}
                            sx={{
                                position: "absolute",
                                left: -BOOK.width / 2,
                                top: -BOOK.height,
                                transformStyle: "preserve-3d",
                                transform: `translateX(${RING_RADIUS * Math.sin(angle)}px) translateZ(${RING_RADIUS * (Math.cos(angle) - 1) + FRONT_Z}px) rotateY(${-Math.sin(angle) * 38}deg)`,
                            }}
                        >
                            <Book3D loading {...BOOK} tilt={0} inScene />
                        </Box>
                    );
                })}
            </Stage>
            <Box sx={{ minHeight: 44 }} />
            <Box sx={{ height: 24 }} />
        </Stack>
    );
}
