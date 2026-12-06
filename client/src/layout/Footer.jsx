import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Logo from "../assets/logos/Logo.svg";

const CONTACT_EMAIL = "contact.maiznadeem@gmail.com";

export default function Footer() {
    return (
        <Box component="footer" sx={{ mt: 8, width: "100%", bgcolor: "surface.main", py: 3, textAlign: "center" }}>
            <Box component="img" src={Logo} alt="Great Read" sx={{ mx: "auto", mb: 2, height: { xs: 64, md: 96 } }} />
            <Stack spacing={0.5}>
                <Link href={`mailto:${CONTACT_EMAIL}`} variant="caption" color="inherit">
                    {CONTACT_EMAIL}
                </Link>
                <Typography variant="caption">Copyright &copy; {new Date().getFullYear()}. All rights reserved.</Typography>
            </Stack>
        </Box>
    );
}
