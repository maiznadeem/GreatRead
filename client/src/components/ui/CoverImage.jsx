import { useState } from "react";
import Skeleton from "./Skeleton";

/**
 * A book cover that shows a skeleton until the image arrives, then fades in.
 * The wrapper sets the size (pass it in `className`); the image always covers it.
 */
export default function CoverImage({ src, alt, className = "", imgClassName = "", loading = "lazy", children }) {
    const [loadedSrc, setLoadedSrc] = useState(null);
    const loaded = loadedSrc === src;

    return (
        <div className={`relative overflow-hidden ${className}`}>
            {!loaded && <Skeleton fill />}
            <img
                src={src}
                alt={alt}
                loading={loading}
                decoding="async"
                onLoad={() => setLoadedSrc(src)}
                onError={() => setLoadedSrc(src)}
                className={`h-full w-full object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
            />
            {children}
        </div>
    );
}
