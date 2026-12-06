import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { PLAN_LIST } from "./plans";

const PANEL_SX = { width: "100%", p: 4, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 };
const COPY_SX = { maxWidth: 500, textAlign: "center" };
const PLANS_SX = {
    width: "100%",
    maxWidth: { xs: 200, sm: "none" },
    flexDirection: { xs: "column", sm: "row" },
    gap: { xs: 1, sm: 2 },
};
const PLAN_BUTTON_SX = {
    flex: 1,
    flexDirection: "column",
    px: 2,
    py: 1.5,
    borderRadius: 4,
    typography: { xs: "body1", sm: "subtitle1" },
    fontWeight: 600,
};
const UNSELECTED_SX = { bgcolor: "background.default", color: "text.primary" };

// The plan picker. Clicking the chosen plan again deselects it.
export default function PlanPicker({ planId, handlePlanClick }) {
    return (
        <Paper variant="surface" sx={PANEL_SX}>
            <Typography variant="subtitle1" sx={{ ...COPY_SX, fontWeight: 400 }}>
                Unlock{" "}
                <Box component="span" sx={{ color: "primary.main" }}>
                    5 to 8 pivotal insights, ideas, or concepts
                </Box>{" "}
                extracted word by word from any book.
            </Typography>
            <Stack role="group" aria-label="Choose a plan" sx={PLANS_SX}>
                {PLAN_LIST.map((plan) => {
                    const selected = plan.id === planId;
                    return (
                        <Button
                            key={plan.id}
                            variant={selected ? "contained" : "outlined"}
                            color="primary"
                            aria-pressed={selected}
                            onClick={() => handlePlanClick(plan.id)}
                            sx={[PLAN_BUTTON_SX, !selected && UNSELECTED_SX]}
                        >
                            <span>Any {plan.books} books from</span>
                            <span>{plan.categoryLabel}</span>
                            <span>{plan.price}</span>
                        </Button>
                    );
                })}
            </Stack>
            <Typography variant="body2" sx={COPY_SX}>
                Downloadable as: PDF and Word
            </Typography>
        </Paper>
    );
}
