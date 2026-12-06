import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Header from "./Header";
import Footer from "./Footer";

// Starts each page at the top, unless the URL points at a section.
function useScrollToTopOnNavigate() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname, hash]);
}

export default function Layout() {
    useScrollToTopOnNavigate();

    return (
        <Stack sx={{ minHeight: "100vh", alignItems: "center" }}>
            <Header />
            {/* Clears the fixed header. */}
            <Box component="main" sx={{ width: "100%", maxWidth: 2300, flex: 1, pt: { xs: 20, sm: 18 } }}>
                <Outlet />
            </Box>
            <Footer />
        </Stack>
    );
}
