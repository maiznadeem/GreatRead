import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import TopPicksShowcase, { TopPicksShowcaseSkeleton } from "./TopPicksShowcase";
import LoadingStatus from "../../components/LoadingStatus";
import { useTopPicks } from "../catalogue/useCatalog";
import { useReadingList } from "../reading-list/ReadingListContext";

const Accent = ({ children }) => (
    <Box component="span" sx={{ color: "primary.dark" }}>
        {children}
    </Box>
);

function BannerCard({ title, children, action, centred = false, sx }) {
    return (
        <Paper
            variant="surface"
            sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 2,
                width: { xs: "100%", lg: "33.333%" },
                px: { xs: 3, lg: 6 },
                py: { xs: 3, sm: 4 },
                textAlign: centred ? "center" : "left",
                alignItems: centred ? "center" : "stretch",
                ...sx,
            }}
        >
            <Typography variant="h3" component="h2">
                {title}
            </Typography>
            {children}
            {action && <Box sx={{ display: "flex", justifyContent: "center" }}>{action}</Box>}
        </Paper>
    );
}

function TopPicks({ onSelect }) {
    const { topPicks, isLoading } = useTopPicks();

    if (isLoading) {
        return (
            <>
                <LoadingStatus label="Loading top picks" />
                <TopPicksShowcaseSkeleton />
            </>
        );
    }
    if (topPicks.length === 0) {
        return (
            <Typography variant="subtitle1" color="text.secondary" sx={{ py: 8 }}>
                This month&apos;s picks are on their way.
            </Typography>
        );
    }
    return <TopPicksShowcase books={topPicks} onSelect={onSelect} />;
}

const monthLabel = () => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date());

/** The home page hero: tagline, notes, this month's top picks and the reading list. */
export default function Banner({ onSelectTopPick }) {
    const { isOpen: isReadingListOpen, open: openReadingList, close: closeReadingList } = useReadingList();

    return (
        <Box component="section" sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
            <Stack spacing={{ xs: 3, sm: 4 }} sx={{ width: { xs: "100%", sm: "90%", md: "100%", lg: "90%" }, maxWidth: 1100, alignItems: "center" }}>
                <Stack spacing={{ xs: 3, sm: 4 }} sx={{ pb: 3, alignItems: "center", textAlign: "center" }}>
                    <Typography variant="h1" sx={{ maxWidth: 600 }}>
                        <Accent>Think</Accent> Better. <Accent>Be</Accent> Better.{" "}
                        <Box component="span" sx={{ display: { xs: "block", sm: "inline" } }}>
                            <Accent>Do</Accent> Better.
                        </Box>
                    </Typography>
                    <Typography variant="subtitle1" sx={{ maxWidth: { xs: 350, sm: 380 } }}>
                        The internet&apos;s <Accent>largest</Accent> destination for <Accent>non-fiction books</Accent> that
                        will inspire you.
                    </Typography>
                </Stack>

                <Stack direction={{ xs: "column", lg: "row" }} spacing={2} sx={{ width: "100%" }}>
                    <BannerCard
                        title="Insights & Ideas"
                        action={
                            <Button component={RouterLink} to="/notes" variant="contained">
                                Save me money and time
                            </Button>
                        }
                    >
                        <Typography variant="subtitle1" sx={{ maxWidth: 400 }}>
                            Access notes containing key ideas, insights and concepts from over 3,000 books for a{" "}
                            <Accent>fraction of the time and money</Accent> to read them.
                        </Typography>
                    </BannerCard>

                    <BannerCard
                        title="Top 3 Picks"
                        centred
                        // Less side padding on large screens, so the shelf has room for all three books.
                        sx={{ order: { xs: -1, lg: 0 }, px: { xs: 3, lg: 2.5 } }}
                    >
                        <TopPicks onSelect={onSelectTopPick} />
                        <Typography variant="h3" component="p">
                            {monthLabel()}
                        </Typography>
                    </BannerCard>

                    <BannerCard
                        title="Reading List"
                        action={
                            <Button
                                variant="contained"
                                onClick={isReadingListOpen ? closeReadingList : openReadingList}
                                aria-pressed={isReadingListOpen}
                                sx={{ width: 144 }}
                            >
                                {isReadingListOpen ? "Close" : "Start"}
                            </Button>
                        }
                    >
                        <Stack spacing={1}>
                            <Typography variant="subtitle1">
                                Your next <Accent>career move, inspiration or motivation</Accent> can be in one of the books
                                you choose to read.
                            </Typography>
                            <Typography variant="subtitle1">What are you waiting for?</Typography>
                        </Stack>
                    </BannerCard>
                </Stack>
            </Stack>
        </Box>
    );
}
