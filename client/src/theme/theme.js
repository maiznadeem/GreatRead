import { alpha, createTheme } from "@mui/material/styles";

/**
 * The site's design system. Every colour, font size, radius, breakpoint and component style
 * lives here. Components use MUI components with theme values (`color="primary"`,
 * `bgcolor: "surface.main"`, `variant="h3"`, `<Paper variant="surface">`) and never hardcode them.
 * See client/README.md for the conventions.
 */

const { augmentColor } = createTheme().palette;
const color = (name, main, extra = {}) => augmentColor({ color: { main, ...extra }, name });

const BRAND = "#956829";
// Tailwind-sized breakpoints (the layouts were designed against these), plus xxl for very wide screens.
const BREAKPOINTS = { xs: 0, sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1900 };
const up = (key) => `@media (min-width:${BREAKPOINTS[key]}px)`;

const theme = createTheme({
    cssVariables: true,
    breakpoints: { values: BREAKPOINTS },
    palette: {
        primary: color("primary", BRAND, { dark: "#7A5420", light: "#B78D5A", contrastText: "#FFFFFF" }),
        secondary: color("secondary", "#623A06", { contrastText: "#FFFFFF" }),
        // Call to action: checkout and retry.
        accent: color("accent", "#FFA500", { dark: "#E69500", contrastText: "#1F1B16" }),
        // Warm panel colour: cards, the footer, the checkout panel.
        surface: color("surface", "#F2EADF", { dark: "#E6D9C6", contrastText: "#1F1B16" }),
        error: color("error", "#CC0000"),
        background: { default: "#FFF8EC", paper: "#FFFFFF" },
        text: { primary: "#1F1B16", secondary: "#5C5248" },
        divider: alpha(BRAND, 0.25),
        // The category labels drawn on the miniature notes page (they mirror the generated document).
        previewLabel: { first: "#EF6C00", second: "#1976D2" },
        // The top-picks shelf.
        wood: { light: "#B7834F", main: "#8C5B2F", dark: "#5B3A1D" },
    },
    shape: { borderRadius: 8 },
    typography: {
        fontFamily: "'Manrope', system-ui, sans-serif",
        // Page hero.
        h1: { fontSize: "1.875rem", fontWeight: 600, lineHeight: 1.25, [up("sm")]: { fontSize: "2.25rem" } },
        // Section titles ("Page Preview", "Examples"); brand coloured.
        h2: { fontSize: "1.875rem", fontWeight: 600, lineHeight: 1.25, color: BRAND },
        // Card and panel titles.
        h3: { fontSize: "1.5rem", fontWeight: 600, lineHeight: 1.3, [up("xl")]: { fontSize: "1.875rem" } },
        // Wizard questions and panel headings.
        h4: { fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.4, [up("sm")]: { fontSize: "1.5rem" } },
        h5: { fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.4 },
        h6: { fontSize: "1rem", fontWeight: 600, lineHeight: 1.5 },
        // Emphasised lead copy in cards.
        subtitle1: { fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.5, [up("sm")]: { fontSize: "1.25rem" } },
        subtitle2: { fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.5 },
        body1: { fontSize: "1rem", lineHeight: 1.5 },
        body2: { fontSize: "0.875rem", lineHeight: 1.5 },
        caption: { fontSize: "0.75rem", lineHeight: 1.5 },
        button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: {
                    scrollBehavior: "smooth",
                    "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto" },
                },
                // Thin brand-coloured scrollbars everywhere (scrollbar-color inherits; scrollbar-width doesn't).
                "*": { scrollbarWidth: "thin" },
                body: { minWidth: 320, overflowX: "hidden", scrollbarColor: `${BRAND} transparent` },
                // Hidden as allowed by Google; the checkout panel shows the required notice instead.
                ".grecaptcha-badge": { visibility: "hidden" },
            },
        },
        MuiButtonBase: {
            styleOverrides: {
                // A visible keyboard focus ring on everything clickable (book covers, chips, buttons).
                root: ({ theme: t }) => ({
                    "&.Mui-focusVisible": { outline: `2px solid ${t.vars.palette.primary.main}`, outlineOffset: 3 },
                }),
            },
        },
        MuiButton: {
            styleOverrides: { root: { borderRadius: 8, whiteSpace: "nowrap" } },
        },
        MuiPaper: {
            styleOverrides: { rounded: { borderRadius: 12 } },
            variants: [
                // Warm panel: banner cards, the plan picker, the checkout panel.
                {
                    props: { variant: "surface" },
                    style: ({ theme: t }) => ({ backgroundColor: t.vars.palette.surface.main, boxShadow: t.shadows[8] }),
                },
                // Dashed outline: book cards and the reading-list shelf.
                {
                    props: { variant: "dashed" },
                    style: ({ theme: t }) => ({
                        backgroundColor: "transparent",
                        border: `2px dashed ${t.vars.palette.grey[400]}`,
                        boxShadow: "none",
                    }),
                },
            ],
        },
        MuiSkeleton: {
            defaultProps: { animation: "wave" },
            styleOverrides: {
                root: { backgroundColor: alpha(BRAND, 0.1) },
                rounded: { borderRadius: 8 },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { fontWeight: 600, borderRadius: 8 },
                outlined: ({ theme: t }) => ({ backgroundColor: t.vars.palette.background.default }),
            },
        },
        MuiToggleButton: {
            styleOverrides: {
                root: ({ theme: t }) => ({
                    textTransform: "none",
                    fontWeight: 600,
                    color: t.vars.palette.text.primary,
                    backgroundColor: t.vars.palette.background.paper,
                    "&.Mui-selected, &.Mui-selected:hover": {
                        color: t.vars.palette.primary.contrastText,
                        backgroundColor: t.vars.palette.primary.main,
                    },
                }),
            },
        },
        MuiOutlinedInput: {
            styleOverrides: { root: ({ theme: t }) => ({ backgroundColor: t.vars.palette.background.paper }) },
        },
        MuiPagination: {
            defaultProps: { color: "primary", shape: "rounded", variant: "outlined" },
        },
        MuiPaginationItem: {
            styleOverrides: {
                root: { fontWeight: 600 },
                outlined: ({ theme: t }) => ({
                    backgroundColor: t.vars.palette.background.paper,
                    borderColor: t.vars.palette.divider,
                    "&.Mui-selected": {
                        backgroundColor: t.vars.palette.primary.main,
                        borderColor: t.vars.palette.primary.main,
                        color: t.vars.palette.primary.contrastText,
                    },
                    "@media (hover: hover)": {
                        "&.Mui-selected:hover": { backgroundColor: t.vars.palette.primary.dark },
                    },
                }),
                // The "…" gap isn't a button; keep it plain.
                ellipsis: { border: 0, backgroundColor: "transparent" },
            },
        },
        MuiSwitch: {
            defaultProps: { color: "primary" },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: ({ theme: t }) => ({
                    fontSize: 12,
                    backgroundColor: t.vars.palette.background.paper,
                    color: t.vars.palette.text.primary,
                    boxShadow: t.shadows[4],
                }),
            },
        },
        MuiDialog: {
            styleOverrides: { paper: { borderRadius: 16 } },
        },
        MuiLink: {
            defaultProps: { underline: "hover" },
        },
    },
});

export default theme;
