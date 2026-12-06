import Slider from "@mui/material/Slider";

export default function Step3({ name, period, goal, onGoalChange }) {
    return (
        <>
            <h2 className="text-center text-xl font-semibold text-ink sm:text-2xl">
                Hi {name}, how many books would you like to read in {period}?
            </h2>
            <p className="text-center text-xl font-semibold text-primary sm:text-2xl">
                {goal === 1 ? "1 Book" : `${goal} Books`}
            </p>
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
