import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import { alpha } from "@mui/material/styles";
import CoverImage from "./CoverImage";

const px = (value) => (typeof value === "number" ? `${value}px` : value);
// Each breakpoint value of a responsive size, as px.
const toCss = (value) =>
    typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, v]) => [key, px(v)])) : px(value);

// Covers are hinged on the left and rounded on the open edge, like a hardback.
const COVER_RADIUS = "2px 5px 5px 2px";

const FACE = { position: "absolute", inset: 0, borderRadius: COVER_RADIUS };

/**
 * A book drawn in 3D: a lit, glossy front cover, a block of pages down the fore-edge, a back
 * cover tinted from the cover art, and a soft shadow on the floor. It is turned so the pages show,
 * and lifts and straightens on hover (or while the button around it has keyboard focus).
 *
 * Every book cover on the site uses this. `width` and `height` take px numbers or responsive
 * objects ({ xs: 128, sm: 160 }); the thickness scales with the width. `children` are drawn
 * over the cover (for example a "selected" overlay). Pass `loading` for a skeleton book, and
 * `interactive={false}` where something else animates the book (the top-picks showcase).
 */
export default function Book3D({
    src,
    alt = "",
    width,
    height,
    tilt = 30,
    hoverTilt = 10,
    interactive = true,
    loading = false,
    imageLoading,
    children,
    sx,
}) {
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
                    perspective: 1000,
                },
                interactive && {
                    "&:hover, .Mui-focusVisible > &": {
                        "& > [data-book-body]": { transform: `translateY(-6px) rotateY(${-hoverTilt}deg)` },
                        "& > [data-book-shadow]": { opacity: 0.5, transform: "scaleX(0.9)" },
                    },
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            {/* Soft contact shadow on the floor; it stays flat while the book turns. */}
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
                {/* Back cover: the cover art, darkened, so the board edge matches the book's colours. */}
                <Box
                    sx={(theme) => ({
                        ...FACE,
                        transform: "translateZ(calc(var(--book-d) / -2))",
                        bgcolor: "secondary.dark",
                        backgroundImage: src && !loading ? `url("${src}")` : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "right center",
                        filter: "brightness(0.55) saturate(1.1)",
                        boxShadow: `-6px 6px 18px ${alpha(theme.palette.common.black, 0.25)}`,
                    })}
                />
                {/* Page block along the fore-edge: fine page lines, shaded towards the covers. */}
                <Box
                    sx={(theme) => ({
                        position: "absolute",
                        top: "3px",
                        bottom: "3px",
                        left: "calc(var(--book-w) - var(--book-d) / 2 - 3px)",
                        width: "var(--book-d)",
                        transform: "rotateY(90deg)",
                        background: [
                            `linear-gradient(90deg, ${alpha(theme.palette.common.black, 0.18)}, transparent 25%, transparent 75%, ${alpha(theme.palette.common.black, 0.22)})`,
                            `repeating-linear-gradient(90deg, ${theme.palette.background.paper} 0 1px, ${theme.palette.grey[200]} 1px 2px)`,
                        ].join(", "),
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
