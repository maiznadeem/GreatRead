import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

/**
 * Pick one of a few options, shown as buttons (time period, how to pick books).
 * `columns` lays the options out in a grid; the selection can't be cleared.
 */
export default function ChoiceGroup({ label, options, value, onChange, columns = options.length }) {
    return (
        <ToggleButtonGroup
            exclusive
            value={value}
            onChange={(_, next) => next !== null && onChange(next)}
            aria-label={label}
            sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: `repeat(${columns}, 1fr)` },
                gap: 1,
                // Separate buttons, not a joined bar.
                "& .MuiToggleButtonGroup-grouped": { m: 0, border: 0, borderRadius: 1, boxShadow: 2, px: 2, py: 1 },
            }}
        >
            {options.map((option) => (
                <ToggleButton key={option.value} value={option.value} size="small">
                    {option.label}
                </ToggleButton>
            ))}
        </ToggleButtonGroup>
    );
}
