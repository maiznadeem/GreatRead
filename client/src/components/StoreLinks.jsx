import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import amazonIcon from "../assets/links/amazon.png";
import perlegoIcon from "../assets/links/perlego.png";
import { CAN_HOVER } from "../theme/media";

const STORES = [
    { field: "amazon", label: "Amazon", icon: amazonIcon },
    { field: "perlego", label: "Perlego", icon: perlegoIcon },
];

// Links to the book on each store that has a URL for it. `iconHeight` is in px.
export default function StoreLinks({ book, iconHeight = 16 }) {
    const stores = STORES.filter((store) => book[store.field]);
    if (stores.length === 0) return null;

    return (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            {stores.map((store) => (
                <Link
                    key={store.field}
                    href={book[store.field]}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={store.label}
                    aria-label={`${book.title ?? "This book"} on ${store.label}`}
                    sx={{ display: "flex", [CAN_HOVER]: { "&:hover": { opacity: 0.8 } } }}
                >
                    <Box component="img" src={store.icon} alt="" sx={{ height: iconHeight, width: "auto" }} />
                </Link>
            ))}
        </Stack>
    );
}
