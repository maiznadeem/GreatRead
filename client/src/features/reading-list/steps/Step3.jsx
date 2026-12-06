import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";

export default function Step3({ name, period, goal, onGoalChange }) {
    return (
        <>
            <Typography variant="h4" component="h2" align="center">
                Hi {name}, how many books would you like to read in {period}?
            </Typography>
            <Typography variant="h4" component="p" color="primary" align="center">
                {goal === 1 ? "1 Book" : `${goal} Books`}
            </Typography>
            <Slider
                aria-label="Number of books"
                color="primary"
                min={1}
                max={100}
                value={goal}
                valueLabelDisplay="auto"
                onChange={(_, value) => onGoalChange(value)}
                sx={{ maxWidth: 500, width: "80%" }}
            />
        </>
    );
}
