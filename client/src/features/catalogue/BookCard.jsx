import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import Zoom from "@mui/material/Zoom";
import { alpha } from "@mui/material/styles";

import Book3D from "../../components/Book3D";
import StoreLinks from "../../components/StoreLinks";
import quoteLeft from "../../assets/links/inverted-comma-left.svg";
import quoteRight from "../../assets/links/inverted-comma-right.svg";
import addIcon from "../../assets/buttons/Add.svg";
import removeIcon from "../../assets/buttons/Remove.svg";
import tickIcon from "../../assets/buttons/tick.png";

const COVER_SIZE = { width: { xs: 128, sm: 160 }, height: { xs: 208, sm: 256 } };
// The book overhangs the card's top-left corner.
const COVER_POSITION = { mt: -8, ml: -5, flexShrink: 0, alignSelf: "flex-start" };
const CORNER = { position: "absolute", top: -16, right: -16 };

function CategoryIcons({ book, categoryByName }) {
    const categories = book.categories.map((name) => categoryByName.get(name)).filter((category) => category?.image);

    return (
        <Stack direction="row" spacing={2}>
            {categories.map((category) => (
                <Tooltip key={category.name} title={category.name} slots={{ transition: Zoom }} enterTouchDelay={0}>
                    <Box component="img" src={category.image} alt={category.name} tabIndex={0} sx={{ height: 24, cursor: "help" }} />
                </Tooltip>
            ))}
        </Stack>
    );
}

function Quote({ children }) {
    return (
        <Box sx={{ display: "flex", flex: 1, alignItems: "center" }}>
            <Box component="img" src={quoteLeft} alt="" sx={{ position: "absolute", top: -16, left: { xs: 128, sm: 144 } }} />
            <Box component="img" src={quoteRight} alt="" sx={{ position: "absolute", right: -16, bottom: 56 }} />
            <Typography color="text.secondary" sx={{ typography: { xs: "caption", sm: "body2" } }}>
                {children}
            </Typography>
        </Box>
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
        <Book3D src={book.image} alt={selection ? "" : book.title} {...COVER_SIZE}>
            {selected && (
                <Stack
                    spacing={1}
                    sx={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", bgcolor: (theme) => alpha(theme.palette.common.black, 0.7) }}
                >
                    <img src={tickIcon} alt="" />
                    <Typography variant="subtitle2" sx={{ color: "common.white" }}>
                        {selection.selectedLabel}
                    </Typography>
                </Stack>
            )}
        </Book3D>
    );

    return (
        <Paper variant="dashed" component="article" sx={{ position: "relative", p: 2 }}>
            <Stack direction="row" spacing={2}>
                {selection ? (
                    <ButtonBase
                        onClick={toggle}
                        disabled={!canToggle}
                        aria-pressed={selected}
                        aria-label={actionLabel}
                        disableRipple
                        sx={{ ...COVER_POSITION, borderRadius: 1 }}
                    >
                        {cover}
                    </ButtonBase>
                ) : (
                    <Box sx={COVER_POSITION}>{cover}</Box>
                )}
                <Quote>{book.quote}</Quote>
            </Stack>

            <Stack direction="row" sx={{ mt: 2, alignItems: "center", justifyContent: "space-between" }}>
                <CategoryIcons book={book} categoryByName={categoryByName} />
                <StoreLinks book={book} />
            </Stack>

            {canToggle && (
                // A pointer shortcut; keyboard and screen-reader users use the cover button.
                <IconButton onClick={toggle} tabIndex={-1} aria-hidden="true" sx={{ ...CORNER, p: 0 }}>
                    <Box component="img" src={selected ? removeIcon : addIcon} alt="" sx={{ width: 32, height: 32 }} />
                </IconButton>
            )}
            {!selection && featured && (
                <Chip label="Featured" color="secondary" sx={{ ...CORNER, px: 1, boxShadow: 4 }} />
            )}
        </Paper>
    );
}

export function BookCardSkeleton() {
    return (
        <Paper variant="dashed" aria-hidden="true" sx={{ p: 2, borderColor: "divider" }}>
            <Stack direction="row" spacing={2}>
                <Book3D loading {...COVER_SIZE} sx={COVER_POSITION} />
                <Stack spacing={1.25} sx={{ flex: 1, justifyContent: "center" }}>
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="92%" />
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="66%" />
                </Stack>
            </Stack>
            <Stack direction="row" sx={{ mt: 2, justifyContent: "space-between" }}>
                <Stack direction="row" spacing={2}>
                    <Skeleton variant="circular" width={24} height={24} />
                    <Skeleton variant="circular" width={24} height={24} />
                </Stack>
                <Stack direction="row" spacing={1}>
                    <Skeleton variant="rounded" width={56} height={16} />
                    <Skeleton variant="rounded" width={56} height={16} />
                </Stack>
            </Stack>
        </Paper>
    );
}
