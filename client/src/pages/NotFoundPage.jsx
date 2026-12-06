import { Link as RouterLink } from "react-router-dom";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function NotFoundPage() {
    return (
        <Stack component="section" spacing={2} sx={{ minHeight: "50vh", alignItems: "center", justifyContent: "center", px: 2, textAlign: "center" }}>
            <Typography variant="h1" component="p" color="primary">
                404
            </Typography>
            <Typography variant="h3" component="h1">
                This page doesn&apos;t exist
            </Typography>
            <Typography color="text.secondary">The link may be old, or the address may have a typo.</Typography>
            <Button component={RouterLink} to="/" variant="contained">
                Back to the homepage
            </Button>
        </Stack>
    );
}
