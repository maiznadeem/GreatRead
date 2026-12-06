import { useEffect, useState } from "react";
import { motion } from "motion/react";
import CoverImage from "../ui/CoverImage";
import Skeleton from "../ui/Skeleton";

const SPRING = { type: "spring", stiffness: 160, damping: 22 };
const AUTOPLAY_MS = 5000;
const PAUSE_AFTER_CLICK_MS = 3000;
const CARD_SIZE = "h-[260px] w-[160px]";

// Distance from the active slide, wrapped so the carousel loops (-1 is left, 1 is right).
function offsetFrom(index, active, total) {
    const half = Math.floor(total / 2);
    let offset = index - active;
    if (offset > half) offset -= total;
    if (offset < -half) offset += total;
    return offset;
}

function slotStyle(offset) {
    const centre = offset === 0;
    return {
        x: offset * 90,
        rotateY: offset * -35,
        scale: centre ? 1 : 0.7,
        opacity: centre ? 1 : 0.45,
        boxShadow: centre ? "0 20px 25px rgb(0 0 0 / 25%)" : "0 2px 10px rgb(0 0 0 / 8%)",
    };
}

/**
 * A looping 3D carousel of the month's top picks. Clicking a side book brings it to the front;
 * clicking the front book calls `onSelect(book)`.
 */
export default function TopPickCarousel({ books, onSelect }) {
    const total = books.length;
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);

    useEffect(() => {
        if (paused || hovered || total < 2) return undefined;
        const timer = setInterval(() => setActive((current) => (current + 1) % total), AUTOPLAY_MS);
        return () => clearInterval(timer);
    }, [paused, hovered, total]);

    useEffect(() => {
        if (!paused) return undefined;
        const timer = setTimeout(() => setPaused(false), PAUSE_AFTER_CLICK_MS);
        return () => clearTimeout(timer);
    }, [paused, active]);

    const handleClick = (index) => {
        if (index === active) {
            onSelect(books[index]);
            return;
        }
        setActive(index);
        setPaused(true);
    };

    return (
        <div
            className="relative mx-auto h-[250px] w-4/5 max-w-[300px] perspective-[1200px]"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            {books.map((book, index) => {
                const offset = offsetFrom(index, active, total);
                const isFront = offset === 0;
                return (
                    <motion.button
                        key={book._id}
                        type="button"
                        onClick={() => handleClick(index)}
                        aria-label={isFront ? `Find ${book.title} in the books below` : `Show ${book.title}`}
                        tabIndex={isFront ? 0 : -1}
                        animate={slotStyle(offset)}
                        transition={SPRING}
                        style={{ zIndex: 10 - Math.abs(offset) }}
                        className={`absolute inset-0 m-auto overflow-hidden rounded-xl backface-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${CARD_SIZE}`}
                    >
                        <CoverImage src={book.image} alt="" loading="eager" className="h-full w-full" />
                    </motion.button>
                );
            })}
        </div>
    );
}

export function TopPickCarouselSkeleton() {
    return (
        <div className="relative mx-auto h-[250px] w-4/5 max-w-[300px]" aria-hidden="true">
            <Skeleton fill className={`m-auto -translate-x-[90px] scale-70 rounded-xl opacity-50 ${CARD_SIZE}`} />
            <Skeleton fill className={`m-auto translate-x-[90px] scale-70 rounded-xl opacity-50 ${CARD_SIZE}`} />
            {/* Solid backing so the front card hides the side ones instead of blending with them. */}
            <div className={`absolute inset-0 m-auto rounded-xl bg-surface shadow-lg ${CARD_SIZE}`}>
                <Skeleton fill className="rounded-xl" />
            </div>
        </div>
    );
}
