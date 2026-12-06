import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { PLAN_LIST } from "./plans";
import { CAN_HOVER } from "../../theme/media";

const PLAN_CARD_SX = (selected) => (theme) => ({
    position: "relative",
    flex: 1,
    // Phones: a compact row, details left and price right. From sm: a card, price on top.
    display: "grid",
    gridTemplateAreas: { xs: '"books price" "scope price"', sm: '"price" "books" "scope"' },
    gridTemplateColumns: { xs: "1fr auto", sm: "1fr" },
    alignItems: "center",
    justifyItems: "start",
    textAlign: "left",
    columnGap: 2,
    rowGap: 0.5,
    p: { xs: 2, sm: 2.5 },
    pr: { xs: 6, sm: 2.5 },
    borderRadius: 3,
    border: 2,
    borderColor: selected ? "primary.main" : "transparent",
    bgcolor: selected ? "background.paper" : "background.default",
    boxShadow: selected ? theme.shadows[6] : theme.shadows[1],
    transition: theme.transitions.create(["border-color", "box-shadow", "background-color"]),
    [CAN_HOVER]: { "&:hover": { borderColor: selected ? "primary.main" : "divider", boxShadow: theme.shadows[4] } },
});

// The three notes plans as selectable cards. Choosing the selected plan again clears the choice.
export default function PlanPicker({ planId, handlePlanClick }) {
    return (
        <Paper variant="surface" component="section" aria-labelledby="plans-title" sx={{ width: "100%", p: { xs: 2.5, sm: 4 } }}>
            <Typography id="plans-title" variant="h4" component="h1" sx={{ textAlign: "center" }}>
                Key ideas from any book
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 520, mx: "auto", mt: 1, mb: 3, textAlign: "center" }}>
                Each note holds{" "}
                <Box component="span" sx={{ color: "primary.dark", fontWeight: 600 }}>
                    5 to 8 pivotal insights, ideas or concepts
                </Box>
                , quoted word for word from the book. Pick a plan to start.
            </Typography>
            <Stack role="group" aria-label="Plans" direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.5, sm: 2 }}>
                {PLAN_LIST.map((plan) => {
                    const selected = plan.id === planId;
                    return (
                        <ButtonBase key={plan.id} aria-pressed={selected} onClick={() => handlePlanClick(plan.id)} sx={PLAN_CARD_SX(selected)}>
                            {selected && (
                                <CheckCircleIcon color="primary" sx={{ position: "absolute", top: { xs: "50%", sm: 12 }, right: 12, transform: { xs: "translateY(-50%)", sm: "none" } }} aria-hidden="true" />
                            )}
                            <Typography variant="h3" component="span" color="primary.dark" sx={{ gridArea: "price" }}>
                                {plan.price}
                            </Typography>
                            <Typography variant="subtitle2" component="span" sx={{ gridArea: "books" }}>
                                Any {plan.books} books
                            </Typography>
                            <Typography variant="body2" component="span" color="text.secondary" sx={{ gridArea: "scope" }}>
                                from {plan.categoryLabel}
                            </Typography>
                        </ButtonBase>
                    );
                })}
            </Stack>
            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2, textAlign: "center" }}>
                Download as PDF and Word.
            </Typography>
        </Paper>
    );
}
