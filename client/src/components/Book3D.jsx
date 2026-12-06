import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import { alpha } from "@mui/material/styles";
import CoverImage from "./CoverImage";
import { CAN_HOVER } from "../theme/media";

const px = (value) => (typeof value === "number" ? `${value}px` : value);
// Each breakpoint value of a responsive size, as px.
const toCss = (value) =>
    typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, v]) => [key, px(v)])) : px(value);

// Covers are hinged on the left and rounded on the open edge, like a hardback.
const COVER_RADIUS = "2px 5px 5px 2px";
// The page block sits this far inside the covers on the top, bottom and fore-edge.
const PAGE_INSET = 3;

const FACE = { position: "absolute", inset: 0, borderRadius: COVER_RADIUS, backfaceVisibility: "hidden" };

// Page edges: fine lines across the block, shaded towards the covers.
const pagesBackground = (theme, direction) =>
    [
        `linear-gradient(${direction}, ${alpha(theme.palette.common.black, 0.16)}, transparent 22%, transparent 78%, ${alpha(theme.palette.common.black, 0.2)})`,
        `repeating-linear-gradient(${direction}, ${theme.palette.background.paper} 0 1px, ${theme.palette.grey[300]} 1px 2px)`,
    ].join(", ");

/**
 * A book drawn as a solid in 3D: a lit cover, a spine and back cover coloured from the cover art,
 * and a block of pages on the fore-edge and top. Every book cover on the site uses this.
 *
 * - `width` / `height`: px numbers or responsive objects ({ xs: 128, sm: 160 }); thickness scales with width.
 * - `tilt`: how far it is turned to show the pages; on hover (mouse only) it lifts and turns to `hoverTilt`.
 * - `inScene`: the book joins its parent's 3D scene (the parent sets the perspective and turns it)
 *   instead of drawing itself in its own perspective, and has no hover or floor shadow of its own.
 * - `loading`: a skeleton book. `children` are drawn over the cover (for example a "selected" overlay).
 */
export default function Book3D({
    src,
    alt = "",
    width,
    height,
    tilt = 30,
    hoverTilt = 10,
    inScene = false,
    loading = false,
    imageLoading,
    children,
    sx,
}) {
    const art = src && !loading ? `url("${src}")` : "none";

    return (
        <Box
            sx={[
                {
                    "--book-w": toCss(width),
                    "--book-h": toCss(height),
                    // About 16% of the width reads as a hardback's thickness.
                    "--book-d": "calc(var(--book-w) * 0.16)",
                    position: "relative",
                    width: "var(--book-w)",
                    height: "var(--book-h)",
                    flexShrink: 0,
                },
                inScene ? { transformStyle: "preserve-3d" } : { perspective: 1000 },
                !inScene && {
                    [CAN_HOVER]: {
                        "&:hover > [data-book-body]": { transform: `translateY(-6px) rotateY(${-hoverTilt}deg)` },
                        "&:hover > [data-book-shadow]": { opacity: 0.5, transform: "scaleX(0.9)" },
                    },
                    ".Mui-focusVisible > & > [data-book-body]": { transform: `rotateY(${-hoverTilt}deg)` },
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            {!inScene && (
                // Soft contact shadow on the floor; it stays flat while the book turns.
                <Box
                    data-book-shadow=""
                    aria-hidden="true"
                    sx={(theme) => ({
                        position: "absolute",
                        left: "6%",
                        right: "-4%",
                        bottom: "-10px",
                        height: "18px",
                        borderRadius: "50%",
                        background: `radial-gradient(ellipse at center, ${alpha(theme.palette.common.black, 0.45)} 0%, transparent 70%)`,
                        filter: "blur(3px)",
                        opacity: 0.8,
                        transition: theme.transitions.create(["opacity", "transform"], { duration: theme.transitions.duration.complex }),
                    })}
                />
            )}
            <Box
                data-book-body=""
                sx={(theme) => ({
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    transformStyle: "preserve-3d",
                    transform: `rotateY(${-tilt}deg)`,
                    transition: theme.transitions.create("transform", { duration: theme.transitions.duration.complex }),
                    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                })}
            >
                {/* Back cover: the cover art, darkened. */}
                <Box
                    aria-hidden="true"
                    sx={(theme) => ({
                        ...FACE,
                        transform: "translateZ(calc(var(--book-d) / -2)) rotateY(180deg)",
                        bgcolor: "secondary.dark",
                        backgroundImage: art,
                        backgroundSize: "cover",
                        filter: "brightness(0.5)",
                        boxShadow: inScene ? "none" : `6px 6px 18px ${alpha(theme.palette.common.black, 0.25)}`,
                    })}
                />
                {/* Spine: the cover's left edge, stretched and shaded so it reads as a rounded spine. */}
                <Box
                    aria-hidden="true"
                    sx={(theme) => ({
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: "calc(var(--book-d) / -2)",
                        width: "var(--book-d)",
                        transform: "rotateY(-90deg)",
                        backfaceVisibility: "hidden",
                        bgcolor: "secondary.dark",
                        backgroundImage: [
                            `linear-gradient(90deg, ${alpha(theme.palette.common.black, 0.45)}, ${alpha(theme.palette.common.white, 0.12)} 45%, ${alpha(theme.palette.common.black, 0.35)})`,
                            art,
                        ].join(", "),
                        backgroundSize: "100% 100%, calc(var(--book-w) * 4) 100%",
                        backgroundPosition: "0 0, left center",
                        filter: "brightness(0.8)",
                    })}
                />
                {/* Pages along the fore-edge. */}
                <Box
                    aria-hidden="true"
                    sx={(theme) => ({
                        position: "absolute",
                        top: PAGE_INSET,
                        bottom: PAGE_INSET,
                        left: `calc(var(--book-w) - var(--book-d) / 2 - ${PAGE_INSET}px)`,
                        width: "var(--book-d)",
                        transform: "rotateY(90deg)",
                        backfaceVisibility: "hidden",
                        background: pagesBackground(theme, "90deg"),
                    })}
                />
                {/* Pages along the top, seen when the camera is above the book. */}
                <Box
                    aria-hidden="true"
                    sx={(theme) => ({
                        position: "absolute",
                        left: 1,
                        right: PAGE_INSET,
                        top: `calc(${PAGE_INSET}px - var(--book-d) / 2)`,
                        height: "var(--book-d)",
                        transform: "rotateX(90deg)",
                        backfaceVisibility: "hidden",
                        background: pagesBackground(theme, "180deg"),
                    })}
                />
                {/* Front cover. */}
                <Box
                    sx={{
                        ...FACE,
                        overflow: "hidden",
                        transform: "translateZ(calc(var(--book-d) / 2))",
                        bgcolor: "surface.dark",
                    }}
                >
                    {loading ? (
                        <Skeleton variant="rectangular" sx={{ width: "100%", height: "100%", borderRadius: 0 }} />
                    ) : (
                        <CoverImage src={src} alt={alt} loading={imageLoading} sx={{ width: "100%", height: "100%" }} />
                    )}
                    {/* Lighting: the hinge crease near the spine and a soft gloss across the cover. */}
                    <Box
                        aria-hidden="true"
                        sx={(theme) => {
                            const black = (a) => alpha(theme.palette.common.black, a);
                            const white = (a) => alpha(theme.palette.common.white, a);
                            return {
                                position: "absolute",
                                inset: 0,
                                pointerEvents: "none",
                                background: [
                                    `linear-gradient(90deg, ${black(0.3)} 0, ${white(0.3)} 2.5%, ${black(0.18)} 5%, ${white(0.08)} 8%, transparent 14%)`,
                                    `linear-gradient(115deg, ${white(0.28)} 0%, ${white(0.06)} 30%, transparent 45%, ${black(0.12)} 100%)`,
                                ].join(", "),
                            };
                        }}
                    />
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
