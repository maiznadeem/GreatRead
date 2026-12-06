import Skeleton from "../ui/Skeleton";

const PLACEHOLDER_WIDTHS = ["w-24", "w-32", "w-20", "w-28", "w-36", "w-24", "w-28", "w-20", "w-32", "w-24", "w-36", "w-28"];

const LAYOUTS = {
    // Centred rows that wrap (book filters, plan category picker).
    wrap: "flex flex-wrap justify-center gap-2",
    // One row that scrolls sideways (the reading-list shelf).
    scroll: "flex gap-2 overflow-x-auto pb-1 scrollbar-themed",
};

export function CategoryChip({ category, selected, disabled = false, onToggle }) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onToggle(category.name)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg border border-primary px-2.5 py-1.5 text-xs font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${
                selected ? "bg-primary text-white" : "bg-canvas text-ink hover:bg-primary/10"
            }`}
        >
            {category.image && (
                <img src={category.image} alt="" className={`size-3 sm:size-4 ${selected ? "invert" : ""}`} />
            )}
            {category.name}
        </button>
    );
}

/**
 * Toggleable category chips. Shows chip-shaped skeletons while the categories load.
 * `isDisabled(category)` can grey out chips that can't be picked right now.
 */
export default function CategoryChips({
    categories,
    isLoading,
    selected,
    onToggle,
    isDisabled,
    layout = "wrap",
    className = "",
    label = "Filter by category",
}) {
    const layoutClass = `${LAYOUTS[layout]} ${className}`;

    if (isLoading) {
        return (
            <div className={layoutClass} aria-hidden="true">
                {PLACEHOLDER_WIDTHS.map((width, index) => (
                    <Skeleton key={index} className={`h-8 shrink-0 rounded-lg ${width}`} />
                ))}
            </div>
        );
    }

    return (
        <div role="group" aria-label={label} className={layoutClass}>
            {categories.map((category) => (
                <CategoryChip
                    key={category._id ?? category.name}
                    category={category}
                    selected={selected.includes(category.name)}
                    disabled={isDisabled?.(category) ?? false}
                    onToggle={onToggle}
                />
            ))}
        </div>
    );
}
