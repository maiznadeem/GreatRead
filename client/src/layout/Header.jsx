import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Logo from "../assets/logos/Logo.svg";
import { useReadingList } from "../features/reading-list/ReadingListContext";

// Tracks whether the page is at the top and whether the reader is scrolling down (header hides).
function useHeaderScrollState() {
    const [state, setState] = useState({ atTop: true, hidden: false });

    useEffect(() => {
        let lastY = window.scrollY;
        let frame = 0;
        const update = () => {
            frame = 0;
            const y = window.scrollY;
            // Ignore tiny movements (and iOS overscroll) so the header doesn't flicker.
            if (Math.abs(y - lastY) < 6 && y > 0) return;
            setState({ atTop: y <= 0, hidden: y > lastY && y > 80 });
            lastY = y;
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            cancelAnimationFrame(frame);
        };
    }, []);

    return state;
}

// Compact on phones (caption-sized text), regular from sm up.
const NAV_BUTTON_SX = {
    width: { xs: 96, sm: 144 },
    minWidth: 0,
    px: 1,
    py: { xs: 0.5, sm: 0.75 },
    typography: { xs: "caption", sm: "button" },
    fontWeight: 600,
};

export default function Header() {
    const { atTop, hidden } = useHeaderScrollState();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { isOpen: isReadingListOpen, open: openReadingList, close: closeReadingList } = useReadingList();
    const onHome = pathname === "/";

    const handleLogoClick = () => {
        closeReadingList();
        if (onHome) window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleReadingListClick = () => {
        if (!onHome) {
            navigate("/");
            openReadingList();
        } else if (isReadingListOpen) {
            closeReadingList();
        } else {
            openReadingList();
        }
    };

    return (
        <AppBar
            position="fixed"
            color="inherit"
            elevation={atTop ? 0 : 4}
            sx={{
                bgcolor: "background.default",
                px: { xs: 2, sm: 4 },
                py: 2,
                borderBottom: 2,
                borderColor: atTop ? "transparent" : "primary.main",
                transform: hidden ? "translateY(-100%)" : "none",
                transition: (theme) => theme.transitions.create(["transform", "box-shadow", "border-color"]),
            }}
        >
            {/* The short brand rule under the logo at the top of the page. */}
            {atTop && (
                <Box sx={{ position: "absolute", bottom: 0, width: { xs: "40%", sm: "30%" }, borderBottom: 3, borderColor: "primary.main" }} />
            )}
            <Stack component="nav" aria-label="Main" direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                <Box component={RouterLink} to="/" onClick={handleLogoClick} aria-label="Great Read home" sx={{ display: "flex" }}>
                    <Box
                        component="img"
                        src={Logo}
                        alt="Great Read"
                        sx={{ height: atTop ? 128 : 64, transition: (theme) => theme.transitions.create("height") }}
                    />
                </Box>
                <Stack
                    direction={{ xs: atTop ? "column" : "row", sm: "row" }}
                    spacing={{ xs: 0.5, sm: 1 }}
                    sx={{ alignItems: "flex-end" }}
                >
                    <Button component={RouterLink} to={onHome ? "/notes" : "/"} variant="contained" sx={NAV_BUTTON_SX}>
                        {onHome ? "Access Notes" : "Homepage"}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleReadingListClick}
                        aria-pressed={onHome && isReadingListOpen}
                        sx={NAV_BUTTON_SX}
                    >
                        Reading List
                    </Button>
                </Stack>
            </Stack>
        </AppBar>
    );
}
