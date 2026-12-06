import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "@mui/material/Button";
import Logo from "../../assets/logos/Logo.svg";
import { useReadingList } from "../../context/ReadingListContext";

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

const NAV_BUTTON_SX = {
    width: { xs: 96, sm: 144 },
    minWidth: 0,
    py: { xs: 0.5, sm: 0.75 },
    fontSize: { xs: 11, sm: 14 },
    boxShadow: 3,
    "&:hover": { bgcolor: "primary.dark", boxShadow: 3 },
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
        <header
            className={`fixed top-0 left-0 z-50 w-full bg-canvas px-4 py-4 transition-all duration-300 ease-in-out sm:px-8 ${
                hidden ? "-translate-y-full" : ""
            } ${atTop ? "" : "border-b-2 border-primary shadow-md"}`}
        >
            {atTop && <div className="absolute bottom-0 w-[40%] border-b-[3px] border-primary sm:w-[30%]" />}
            <nav className="flex items-center justify-between" aria-label="Main">
                <Link to="/" onClick={handleLogoClick} aria-label="Great Read home" className="rounded-md">
                    <img
                        src={Logo}
                        alt="Great Read"
                        className={`w-auto transition-all duration-300 ${atTop ? "h-32" : "h-16"}`}
                    />
                </Link>
                <div className={`flex items-end justify-center gap-1 sm:flex-row sm:gap-2 ${atTop ? "flex-col" : "flex-row"}`}>
                    <Button component={Link} to={onHome ? "/notes" : "/"} variant="contained" sx={NAV_BUTTON_SX}>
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
                </div>
            </nav>
        </header>
    );
}
