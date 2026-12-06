import amazonIcon from "../../assets/links/amazon.png";
import perlegoIcon from "../../assets/links/perlego.png";

const STORES = [
    { field: "amazon", label: "Amazon", icon: amazonIcon },
    { field: "perlego", label: "Perlego", icon: perlegoIcon },
];

// Links to the book on each store that has a URL for it.
export default function StoreLinks({ book, className = "", iconClassName = "h-4" }) {
    const stores = STORES.filter((store) => book[store.field]);
    if (stores.length === 0) return null;

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {stores.map((store) => (
                <a
                    key={store.field}
                    href={book[store.field]}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={store.label}
                    aria-label={`${book.title ?? "This book"} on ${store.label}`}
                    className="rounded-sm transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-primary"
                >
                    <img src={store.icon} alt="" className={`w-auto ${iconClassName}`} />
                </a>
            ))}
        </div>
    );
}
