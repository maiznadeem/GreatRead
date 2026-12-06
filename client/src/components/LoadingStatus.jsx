import Box from "@mui/material/Box";
import { visuallyHidden } from "@mui/utils";

// Tells screen readers a region is loading while its skeletons are on screen.
export default function LoadingStatus({ label = "Loading" }) {
    return (
        <Box component="span" role="status" sx={visuallyHidden}>
            {label}
        </Box>
    );
}
