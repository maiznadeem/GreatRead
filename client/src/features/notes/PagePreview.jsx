import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import Logo from "../../assets/logos/Logo.png";
import HyperLearning from "../../assets/Preview/HyperLearning.jpg";
import { previewPoints } from "./examples";
import amazonIcon from "../../assets/links/amazon.png";
import perlegoIcon from "../../assets/links/perlego.png";

const OPTIONS = [
    { key: "notes", label: "Space to add your thoughts, ideas or comments" },
    { key: "links", label: "Amazon and Perlego Links" },
    { key: "label", label: "Category label" },
];

const LABEL_CHIPS = [
    { text: "Breaking Your Limits", bgcolor: "previewLabel.first" },
    { text: "Innovation and Creativity", bgcolor: "previewLabel.second" },
];

// The miniature page. Sizes inside are in em, relative to the caption size, so the whole mock scales as one.
const PAGE_SX = {
    width: 384,
    p: 3,
    typography: "caption",
    bgcolor: "background.paper",
    border: 1,
    borderColor: "grey.200",
    boxShadow: 8,
};
const SECTION_BAR_SX = {
    bgcolor: "primary.main",
    color: "primary.contrastText",
    fontSize: "0.67em",
    fontWeight: 600,
    textAlign: "center",
};
const IMAGE_SX = { display: "block", width: "100%", height: "auto" };

// Shows what the generated document looks like, and lets the buyer switch its extras on and off.
export default function PagePreview({ previewOptions, setPreviewOptions }) {
    const toggle = (key) => setPreviewOptions((previous) => ({ ...previous, [key]: !previous[key] }));

    return (
        <Box sx={{ width: "100%", my: 2 }}>
            <Box sx={{ maxWidth: 1280, mx: "auto" }}>
                <Typography variant="h2" sx={{ pt: 2 }}>
                    Page Preview
                </Typography>
                <Stack sx={{ flexDirection: { xs: "column", lg: "row" }, gap: { sm: 4 } }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: { xs: "center", lg: "flex-end" },
                            width: { lg: "50%" },
                            pt: { sm: 4 },
                        }}
                    >
                        <Paper variant="surface" sx={{ p: { sm: 8 }, transform: { xs: "scale(0.9)", sm: "none" } }}>
                            <Box sx={PAGE_SX}>
                                <Stack spacing={2.5} direction="row">
                                    <Stack spacing={1} sx={{ flexShrink: 0 }}>
                                        <Box component="img" src={Logo} alt="Great Read logo" sx={[IMAGE_SX, { width: 64, mb: 2 }]} />
                                        <Box component="img" src={HyperLearning} alt="Sample book cover" sx={[IMAGE_SX, { width: 112 }]} />
                                        {previewOptions.label && (
                                            <Stack spacing={0.5} sx={{ color: "primary.contrastText", fontSize: "0.67em", fontWeight: 600, textAlign: "center" }}>
                                                {LABEL_CHIPS.map((chip) => (
                                                    <Box key={chip.text} sx={{ bgcolor: chip.bgcolor, p: 0.5, borderRadius: 1 }}>
                                                        {chip.text}
                                                    </Box>
                                                ))}
                                            </Stack>
                                        )}
                                        {previewOptions.links && (
                                            <Stack direction="row" spacing={1} sx={{ px: 1, justifyContent: "center", alignItems: "center" }}>
                                                <Box component="img" src={amazonIcon} alt="Amazon" sx={[IMAGE_SX, { width: "50%" }]} />
                                                <Box component="img" src={perlegoIcon} alt="Perlego" sx={[IMAGE_SX, { width: "50%" }]} />
                                            </Stack>
                                        )}
                                    </Stack>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Box sx={SECTION_BAR_SX}>HIGHLIGHTS</Box>
                                        <Box component="ul" sx={{ listStyle: "disc", fontSize: "0.54em", m: 0, p: 0, py: 0.5 }}>
                                            {previewPoints.map((point) => (
                                                <Box component="li" key={point} sx={{ my: 0.5 }}>
                                                    {point}
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                </Stack>
                                <Box sx={{ pb: 8 }}>
                                    <Box sx={[SECTION_BAR_SX, { visibility: previewOptions.notes ? "visible" : "hidden" }]}>NOTES</Box>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                    <Stack sx={{ justifyContent: "center", alignItems: "flex-start" }}>
                        <Typography variant="subtitle1" sx={{ my: 1 }}>
                            Personalize your Notes to include:
                        </Typography>
                        <FormGroup>
                            {OPTIONS.map((option) => (
                                <FormControlLabel
                                    key={option.key}
                                    control={<Checkbox checked={previewOptions[option.key]} onChange={() => toggle(option.key)} />}
                                    label={option.label}
                                />
                            ))}
                        </FormGroup>
                    </Stack>
                </Stack>
            </Box>
        </Box>
    );
}
