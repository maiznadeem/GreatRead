import Box from "@mui/material/Box";
import OutlinedInput from "@mui/material/OutlinedInput";
import Typography from "@mui/material/Typography";
import { visuallyHidden } from "@mui/utils";

export default function Step1({ name, onNameChange }) {
    return (
        <>
            <Typography variant="h4" component="h2" align="center">
                {name.trim() !== "" ? `Hi, ${name}` : "Create your reading goal"}
            </Typography>
            <Box component="label" htmlFor="reading-list-name" sx={visuallyHidden}>
                Your name
            </Box>
            <OutlinedInput
                id="reading-list-name"
                type="text"
                autoFocus
                autoComplete="given-name"
                size="small"
                value={name}
                onChange={(event) => onNameChange(event.target.value)}
                placeholder="Enter your name..."
                sx={{ width: { xs: "80%", sm: "70%" }, maxWidth: 400 }}
            />
            <Typography variant="body2" align="center" sx={{ maxWidth: 500 }}>
                You will be able to download it as a PDF and/or share it on your LinkedIn.
            </Typography>
        </>
    );
}
