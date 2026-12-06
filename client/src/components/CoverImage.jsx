import { useState } from "react";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";

/**
 * A book cover that shows a skeleton until the image arrives, then fades in.
 * Size and shape come from `sx` (width, height, borderRadius); the image always covers the box.
 */
export default function CoverImage({ src, alt, sx, loading = "lazy", children }) {
    const [loadedSrc, setLoadedSrc] = useState(null);
    const loaded = loadedSrc === src;

    return (
        <Box sx={[{ position: "relative", overflow: "hidden", flexShrink: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
            {!loaded && (
                <Skeleton variant="rectangular" sx={{ position: "absolute", inset: 0, height: "100%", borderRadius: 0 }} />
            )}
            <Box
                component="img"
                src={src}
                alt={alt}
                loading={loading}
                decoding="async"
                onLoad={() => setLoadedSrc(src)}
                onError={() => setLoadedSrc(src)}
                sx={{
                    display: "block",
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: loaded ? 1 : 0,
                    transition: (theme) => theme.transitions.create("opacity"),
                }}
            />
            {children}
        </Box>
    );
}
