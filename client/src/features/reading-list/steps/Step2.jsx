import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ChoiceGroup from "../../../components/ChoiceGroup";

const PERIODS = [
    { value: "1 week", label: "1 Week" },
    { value: "1 month", label: "1 Month" },
    { value: "6 months", label: "6 Months" },
    { value: "1 year", label: "1 Year" },
];

export default function Step2({ name, period, onPeriodChange }) {
    return (
        <>
            <Typography variant="h4" component="h2" align="center">
                Hi {name}, what is the time period for your reading list goal?
            </Typography>
            <Box sx={{ width: "100%", maxWidth: 230 }}>
                <ChoiceGroup label="Time period" options={PERIODS} value={period} onChange={onPeriodChange} columns={2} />
            </Box>
        </>
    );
}
