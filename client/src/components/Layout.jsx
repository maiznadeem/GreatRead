import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";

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
        <div className="flex min-h-screen flex-col items-center">
            <Header />
            <main className="w-full max-w-[2300px] flex-1 pt-40 sm:pt-36">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
