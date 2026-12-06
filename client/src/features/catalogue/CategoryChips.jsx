import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";

const PLACEHOLDER_WIDTHS = [96, 128, 80, 112, 144, 96, 112, 80, 128, 96, 144, 112];

const LAYOUTS = {
    // Centred rows that wrap (book filters, plan category picker).
    wrap: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1 },
    // One row that scrolls sideways (the reading-list shelf).
    scroll: { display: "flex", gap: 1, overflowX: "auto", pb: 0.5 },
    // A swipeable row on phones (a wall of 40+ wrapped chips pushes the books off screen),
    // wrapped rows from md up. The row bleeds to the screen edges and fades out at them.
    adaptive: {
        display: "flex",
        gap: 1,
        flexWrap: { xs: "nowrap", md: "wrap" },
        justifyContent: { md: "center" },
        overflowX: { xs: "auto", md: "visible" },
        // Cancels the page and catalogue side padding (2 + 2) so the row runs edge to edge.
        mx: { xs: -4, md: 0 },
        px: { xs: 4, md: 0 },
        pb: { xs: 0.5, md: 0 },
        scrollbarWidth: { xs: "none", md: "auto" },
        maskImage: { xs: "linear-gradient(90deg, transparent, black 16px, black calc(100% - 24px), transparent)", md: "none" },
    },
};

function CategoryIcon({ category, selected, className }) {
    return (
        <Box
            component="img"
            className={className}
            src={category.image}
            alt=""
            // Icons are black line art; invert them on the filled (selected) chip.
            sx={{ width: 16, height: 16, filter: selected ? "invert(1)" : "none" }}
        />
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
    label = "Filter by category",
}) {
    if (isLoading) {
        return (
            <Box sx={LAYOUTS[layout]} aria-hidden="true">
                {PLACEHOLDER_WIDTHS.map((width, index) => (
                    <Skeleton key={index} variant="rounded" width={width} height={32} sx={{ flexShrink: 0 }} />
                ))}
            </Box>
        );
    }

    return (
        <Box role="group" aria-label={label} sx={LAYOUTS[layout]}>
            {categories.map((category) => {
                const isSelected = selected.includes(category.name);
                return (
                    <Chip
                        key={category._id ?? category.name}
                        label={category.name}
                        icon={category.image ? <CategoryIcon category={category} selected={isSelected} /> : undefined}
                        color="primary"
                        variant={isSelected ? "filled" : "outlined"}
                        aria-pressed={isSelected}
                        disabled={isDisabled?.(category) ?? false}
                        onClick={() => onToggle(category.name)}
                        sx={{ flexShrink: 0, color: isSelected ? undefined : "text.primary" }}
                    />
                );
            })}
        </Box>
    );
}
