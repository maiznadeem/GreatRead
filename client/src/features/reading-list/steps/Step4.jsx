import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { SELECTION } from "../constants";
import ChoiceGroup from "../../../components/ChoiceGroup";

const OPTIONS = [
    { value: SELECTION.CHOOSE_FOR_ME, label: "Choose for me*" },
    { value: SELECTION.SELF, label: "I'll choose" },
];

export default function Step4({ name, goal, selectionChoice, onSelectionChange }) {
    return (
        <>
            <Typography variant="h4" component="h2" align="center">
                Hi {name}, how would you like to select {goal === 1 ? "1 book" : `${goal} books`}?
            </Typography>
            <Box sx={{ width: "100%", maxWidth: { xs: 140, sm: 280 } }}>
                <ChoiceGroup
                    label="How to select books"
                    options={OPTIONS}
                    value={selectionChoice}
                    onChange={onSelectionChange}
                />
            </Box>
            <Typography variant="body2" align="center" sx={{ maxWidth: 500 }}>
                *You will have the option to choose the categories before your shelf is stacked for you.
            </Typography>
        </>
    );
}
