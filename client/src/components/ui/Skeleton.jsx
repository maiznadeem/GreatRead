/**
 * A placeholder block with a soft shimmer, tinted from the theme so it sits well on the
 * cream page and on surface panels. Size and shape (rounding) come from `className`.
 * `fill` stretches it over its positioned parent (for image placeholders).
 */
export default function Skeleton({ className = "", fill = false }) {
    return (
        <div
            aria-hidden="true"
            className={`${fill ? "absolute inset-0" : "relative"} overflow-hidden bg-primary/10 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-linear-to-r before:from-transparent before:via-white/60 before:to-transparent motion-reduce:before:hidden ${className}`}
        />
    );
}

// Announces a loading region to screen readers while its skeletons are on screen.
export function LoadingStatus({ label = "Loading" }) {
    return (
        <span role="status" className="sr-only">
            {label}
        </span>
    );
}
