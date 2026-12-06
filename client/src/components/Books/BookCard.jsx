import Tooltip from "@mui/material/Tooltip";
import Zoom from "@mui/material/Zoom";

import CoverImage from "../ui/CoverImage";
import Skeleton from "../ui/Skeleton";
import StoreLinks from "../ui/StoreLinks";
import quoteLeft from "../../assets/links/inverted-comma-left.svg";
import quoteRight from "../../assets/links/inverted-comma-right.svg";
import addIcon from "../../assets/buttons/Add.svg";
import removeIcon from "../../assets/buttons/Remove.svg";
import tickIcon from "../../assets/buttons/tick.png";

const CARD = "relative flex flex-col rounded-lg border-2 border-dashed p-4";
// The cover overhangs the card's top-left corner.
const COVER_POSITION = "-mt-16 -ml-10 shrink-0 rounded-lg shadow-xl";
const COVER_SIZE = "h-52 w-32 sm:h-64 sm:w-40";

function CategoryIcons({ book, categoryByName }) {
    const categories = book.categories.map((name) => categoryByName.get(name)).filter((category) => category?.image);

    return (
        <div className="flex gap-4">
            {categories.map((category) => (
                <Tooltip key={category.name} title={category.name} slots={{ transition: Zoom }} enterTouchDelay={0}>
                    <img src={category.image} alt={category.name} tabIndex={0} className="h-6 w-auto cursor-help" />
                </Tooltip>
            ))}
        </div>
    );
}

/**
 * A book in a list: cover, quote, category icons and store links.
 *
 * Pass `selection` to let the reader pick the book for a list:
 * { selected, canAdd, locked, selectedLabel, onToggle(book) }.
 * Without it the card is read-only and can show a "Featured" badge.
 */
export default function BookCard({ book, categoryByName, featured = false, selection }) {
    const selected = Boolean(selection?.selected);
    const canToggle = Boolean(selection) && !selection.locked && (selected || selection.canAdd);
    const toggle = () => canToggle && selection.onToggle(book);
    const actionLabel = selected ? `Remove ${book.title} from your list` : `Add ${book.title} to your list`;

    const cover = (
        <CoverImage src={book.image} alt={selection ? "" : book.title} className={COVER_SIZE}>
            {selected && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70">
                    <img src={tickIcon} alt="" />
                    <p className="font-semibold text-white">{selection.selectedLabel}</p>
                </div>
            )}
        </CoverImage>
    );

    return (
        <article className={`${CARD} border-gray-400`}>
            <div className="flex gap-4">
                {selection ? (
                    <button
                        type="button"
                        onClick={toggle}
                        disabled={!canToggle}
                        aria-pressed={selected}
                        aria-label={actionLabel}
                        className={`${COVER_POSITION} overflow-hidden transition-transform enabled:hover:scale-[1.02] disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
                    >
                        {cover}
                    </button>
                ) : (
                    <div className={`${COVER_POSITION} overflow-hidden`}>{cover}</div>
                )}
                <div className="flex w-full items-center justify-center">
                    <img className="absolute -top-4 left-32 sm:left-36" src={quoteLeft} alt="" />
                    <img className="absolute -right-4 bottom-14" src={quoteRight} alt="" />
                    <p className="text-xs text-muted sm:text-sm">{book.quote}</p>
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
                <CategoryIcons book={book} categoryByName={categoryByName} />
                <StoreLinks book={book} />
            </div>

            {canToggle && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={actionLabel}
                    className="absolute -top-4 -right-4 rounded-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary"
                >
                    <img src={selected ? removeIcon : addIcon} alt="" className="size-8" />
                </button>
            )}
            {!selection && featured && (
                <span className="absolute -top-4 -right-4 rounded-lg bg-secondary px-4 py-2 text-xs font-semibold text-white shadow-lg">
                    Featured
                </span>
            )}
        </article>
    );
}

export function BookCardSkeleton() {
    return (
        <div className={`${CARD} border-primary/20`} aria-hidden="true">
            <div className="flex gap-4">
                <Skeleton className={`${COVER_POSITION} ${COVER_SIZE}`} />
                <div className="flex w-full flex-col justify-center gap-2.5">
                    <Skeleton className="h-3 w-full rounded" />
                    <Skeleton className="h-3 w-11/12 rounded" />
                    <Skeleton className="h-3 w-full rounded" />
                    <Skeleton className="h-3 w-2/3 rounded" />
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
                <div className="flex gap-4">
                    <Skeleton className="size-6 rounded-full" />
                    <Skeleton className="size-6 rounded-full" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-4 w-14 rounded" />
                    <Skeleton className="h-4 w-14 rounded" />
                </div>
            </div>
        </div>
    );
}
