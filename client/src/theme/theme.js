import { createTheme } from "@mui/material/styles";

// The site's one palette. MUI publishes every colour below as a CSS variable
// (--mui-palette-<name>-<shade>) and index.css maps those onto Tailwind's colour
// utilities, so `bg-primary`, `<Button color="primary">` and `theme.palette.primary`
// all read the same value. Change a colour here, nowhere else.
const { augmentColor } = createTheme().palette;
const color = (name, main, extra = {}) => augmentColor({ color: { main, ...extra }, name });

export const FONT_FAMILY = "'Manrope', ui-sans-serif, system-ui, sans-serif";

const theme = createTheme({
    cssVariables: true,
    palette: {
        primary: color("primary", "#956829", { dark: "#7A5420", light: "#B78D5A", contrastText: "#FFFFFF" }),
        secondary: color("secondary", "#623A06", { contrastText: "#FFFFFF" }),
        // Call-to-action colour for checkout and retry buttons.
        accent: color("accent", "#FFA500", { dark: "#E69500", contrastText: "#1F1B16" }),
        // Warm panel colour for cards, the footer and dialogs.
        surface: color("surface", "#F2EADF", { dark: "#E6D9C6", contrastText: "#1F1B16" }),
        error: color("error", "#CC0000"),
        background: { default: "#FFF8EC", paper: "#FFFFFF" },
        text: { primary: "#1F1B16", secondary: "#5C5248" },
        divider: "rgba(149, 104, 41, 0.25)",
    },
    shape: { borderRadius: 8 },
    typography: {
        fontFamily: FONT_FAMILY,
        button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 8 } },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: ({ theme: t }) => ({
                    fontSize: 12,
                    backgroundColor: t.vars.palette.background.paper,
                    color: t.vars.palette.text.primary,
                    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
                }),
            },
        },
        MuiDialog: {
            styleOverrides: { paper: { borderRadius: 16 } },
        },
    },
});

export default theme;
