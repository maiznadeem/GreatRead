import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";

import Logo from "../../assets/logos/Logo.png";
import HyperLearning from "../../assets/Preview/HyperLearning.jpg";
import amazonIcon from "../../assets/links/amazon.png";
import perlegoIcon from "../../assets/links/perlego.png";
import { previewPoints } from "./examples";

const OPTIONS = [
    { key: "notes", label: "Space for your own notes", description: "Ruled lines under the highlights for your thoughts and ideas." },
    { key: "links", label: "Amazon and Perlego links", description: "Links to buy or read the full book." },
    { key: "label", label: "Category labels", description: "The book's categories, shown under the cover." },
];

const LABEL_CHIPS = [
    { text: "Breaking Your Limits", bgcolor: "previewLabel.first" },
    { text: "Innovation and Creativity", bgcolor: "previewLabel.second" },
];

/*
 * The miniature page. Everything inside is sized in em from the sheet's font size, so the whole
 * page scales as one: smaller on phones, full size from sm up. The proportions follow the
 * generated A4 document: a narrow column for the book and a wide one for the highlights.
 */
const SHEET_SX = (theme) => ({
    width: "100%",
    maxWidth: 400,
    aspectRatio: "1 / 1.414",
    mx: "auto",
    p: "2.2em",
    fontSize: { xs: "6px", sm: "7.5px" },
    lineHeight: 1.45,
    color: "text.primary",
    bgcolor: "background.paper",
    borderRadius: "2px",
    display: "grid",
    gridTemplateColumns: "30% 1fr",
    gridTemplateRows: "1fr auto",
    columnGap: "2em",
    rowGap: "1.6em",
    overflow: "hidden",
    // Paper lifting slightly off the desk.
    boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, 0.08)}, 0 12px 28px -6px ${alpha(theme.palette.common.black, 0.28)}`,
    transform: "rotate(-1deg)",
});
const BAR_SX = {
    bgcolor: "primary.main",
    color: "primary.contrastText",
    fontWeight: 700,
    textAlign: "center",
    letterSpacing: "0.08em",
    py: "0.3em",
    fontSize: "1.1em",
};
const IMAGE_SX = { display: "block", width: "100%", height: "auto" };

function MiniPage({ options }) {
    return (
        <Box sx={SHEET_SX} role="img" aria-label="A sample page of the notes">
            <Stack spacing="1.2em" sx={{ minWidth: 0 }}>
                <Box component="img" src={Logo} alt="" sx={[IMAGE_SX, { width: "58%", mb: "0.6em" }]} />
                <Box component="img" src={HyperLearning} alt="" sx={[IMAGE_SX, { boxShadow: 2 }]} />
                {options.label && (
                    <Stack spacing="0.5em">
                        {LABEL_CHIPS.map((chip) => (
                            <Box
                                key={chip.text}
                                sx={{ bgcolor: chip.bgcolor, color: "common.white", fontWeight: 700, textAlign: "center", borderRadius: "0.6em", py: "0.4em", px: "0.3em" }}
                            >
                                {chip.text}
                            </Box>
                        ))}
                    </Stack>
                )}
                {options.links && (
                    <Stack direction="row" spacing="0.6em" sx={{ alignItems: "center" }}>
                        <Box component="img" src={amazonIcon} alt="" sx={[IMAGE_SX, { width: "48%" }]} />
                        <Box component="img" src={perlegoIcon} alt="" sx={[IMAGE_SX, { width: "48%" }]} />
                    </Stack>
                )}
            </Stack>
            <Box sx={{ minWidth: 0, overflow: "hidden" }}>
                <Box sx={BAR_SX}>HIGHLIGHTS</Box>
                <Box component="ul" sx={{ m: 0, mt: "0.8em", pl: "1.3em" }}>
                    {previewPoints.map((point) => (
                        <Box component="li" key={point} sx={{ mb: "0.7em" }}>
                            {point}
                        </Box>
                    ))}
                </Box>
            </Box>
            {options.notes && (
                <Box sx={{ gridColumn: "1 / -1" }}>
                    <Box sx={BAR_SX}>NOTES</Box>
                    {/* Ruled writing lines. */}
                    <Box
                        sx={(theme) => ({
                            height: "9em",
                            backgroundImage: `repeating-linear-gradient(180deg, transparent 0 2.1em, ${theme.vars.palette.divider} 2.1em calc(2.1em + 1px))`,
                        })}
                    />
                </Box>
            )}
        </Box>
    );
}

// Shows what a page of the notes looks like, and lets the buyer switch its extras on and off.
export default function PagePreview({ previewOptions, setPreviewOptions }) {
    const toggle = (key) => setPreviewOptions((previous) => ({ ...previous, [key]: !previous[key] }));

    return (
        <Box component="section" aria-labelledby="page-preview-title" sx={{ width: "100%", maxWidth: 1100, mx: "auto", my: { xs: 4, sm: 6 } }}>
            <Typography id="page-preview-title" variant="h2" sx={{ mb: { xs: 2, sm: 3 } }}>
                Page preview
            </Typography>
            <Paper
                variant="surface"
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.1fr) minmax(0, 1fr)" },
                    alignItems: "center",
                    gap: { xs: 4, md: 6 },
                    p: { xs: 3, sm: 5, lg: 7 },
                }}
            >
                <MiniPage options={previewOptions} />
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="h4" component="h3">
                            Make the notes yours
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            Choose what each page includes. The preview updates as you go.
                        </Typography>
                    </Box>
                    <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
                        {OPTIONS.map((option) => {
                            const id = `preview-option-${option.key}`;
                            return (
                                <Box
                                    component="li"
                                    key={option.key}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 2,
                                        p: 1.5,
                                        pl: 2,
                                        borderRadius: 2,
                                        bgcolor: "background.paper",
                                    }}
                                >
                                    <Box sx={{ flex: 1 }}>
                                        <Typography component="label" htmlFor={id} variant="subtitle2" sx={{ display: "block", cursor: "pointer" }}>
                                            {option.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {option.description}
                                        </Typography>
                                    </Box>
                                    <Switch id={id} checked={previewOptions[option.key]} onChange={() => toggle(option.key)} />
                                </Box>
                            );
                        })}
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
}
