import { Link } from "react-router-dom";
import Button from "@mui/material/Button";

export default function NotFound() {
    return (
        <section className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
            <p className="text-6xl font-bold text-primary">404</p>
            <h1 className="text-2xl font-semibold">This page doesn&apos;t exist</h1>
            <p className="text-muted">The link may be old, or the address may have a typo.</p>
            <Button component={Link} to="/" variant="contained">
                Back to the homepage
            </Button>
        </section>
    );
}
