import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import enabled from "../../assets/buttons/enabled.svg";
import disabled from "../../assets/buttons/disabled.svg";
import { useReadingList } from "./ReadingListContext";
import { PANEL_SX, SELECTION } from "./constants";
import Step1 from "./steps/Step1";
import Step2 from "./steps/Step2";
import Step3 from "./steps/Step3";
import Step4 from "./steps/Step4";

const STEP_COUNT = 4;
const MAX_NAME_LENGTH = 40;

const titleCase = (text) =>
    text
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

// Side padding keeps the questions clear of the panel's close button.
const STEP_SX = { alignItems: "center", py: { xs: 2, sm: 4 }, px: { xs: 3, sm: 5 } };
const ARROW_SX = { p: 0, "&.Mui-disabled": { opacity: 0.4 } };
const ARROW_ICON_SX = { width: 32, height: 32 };

/** The four-step wizard that collects the reader's name, period, goal and how they will choose books. */
export default function ReadingListForm() {
    const { setDetails } = useReadingList();
    const [step, setStep] = useState(1);
    const [name, setName] = useState("");
    const [period, setPeriod] = useState("1 week");
    const [goal, setGoal] = useState(1);
    const [selectionChoice, setSelectionChoice] = useState(SELECTION.CHOOSE_FOR_ME);

    const canContinue = step !== 1 || name.trim() !== "";
    const isLastStep = step === STEP_COUNT;

    const handleNameChange = (value) => setName(titleCase(value).slice(0, MAX_NAME_LENGTH));

    // Next, Enter and the last step's button all submit the form.
    const handleSubmit = (event) => {
        event.preventDefault();
        if (!canContinue) return;
        if (isLastStep) setDetails({ name: name.trim(), period, goal, selectionChoice });
        else setStep(step + 1);
    };

    return (
        <Paper variant="surface" sx={{ ...PANEL_SX, py: 1.5 }}>
            <form onSubmit={handleSubmit}>
                <Stack spacing={2} sx={STEP_SX}>
                    {step === 1 && <Step1 name={name} onNameChange={handleNameChange} />}
                    {step === 2 && <Step2 name={name} period={period} onPeriodChange={setPeriod} />}
                    {step === 3 && <Step3 name={name} period={period} goal={goal} onGoalChange={setGoal} />}
                    {step === 4 && (
                        <Step4
                            name={name}
                            goal={goal}
                            selectionChoice={selectionChoice}
                            onSelectionChange={setSelectionChoice}
                        />
                    )}
                </Stack>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                    {step > 1 && (
                        <IconButton aria-label="Previous step" onClick={() => setStep(step - 1)} sx={ARROW_SX}>
                            <Box component="img" src={disabled} alt="" sx={ARROW_ICON_SX} />
                        </IconButton>
                    )}
                    <IconButton
                        type="submit"
                        aria-label={isLastStep ? "Create my reading list" : "Next step"}
                        disabled={!canContinue}
                        sx={{ ...ARROW_SX, ml: "auto" }}
                    >
                        <Box component="img" src={enabled} alt="" sx={ARROW_ICON_SX} />
                    </IconButton>
                </Stack>
            </form>
        </Paper>
    );
}
