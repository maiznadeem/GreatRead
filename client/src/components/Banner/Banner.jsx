import { Link } from "react-router-dom";
import Button from "@mui/material/Button";

import TopPickCarousel, { TopPickCarouselSkeleton } from "./TopPickCarousel";
import { LoadingStatus } from "../ui/Skeleton";
import { useTopPicks } from "../../hooks/useCatalog";
import { useReadingList } from "../../context/ReadingListContext";

const Accent = ({ children }) => <span className="text-primary-dark">{children}</span>;

function BannerCard({ title, children, action, className = "" }) {
    return (
        <div className={`flex w-full flex-col justify-between gap-4 rounded-xl bg-surface px-6 py-6 shadow-xl sm:py-8 lg:w-1/3 lg:px-12 ${className}`}>
            <h2 className="text-2xl font-semibold custlg:text-3xl">{title}</h2>
            {children}
            {action && <div className="flex justify-center">{action}</div>}
        </div>
    );
}

function TopPicks({ onSelect }) {
    const { topPicks, isLoading } = useTopPicks();

    // Fixed height so the card doesn't change size when the picks arrive.
    return (
        <div className="flex h-[200px] w-full max-w-[500px] scale-75 items-center justify-center" aria-busy={isLoading}>
            {isLoading ? (
                <>
                    <LoadingStatus label="Loading top picks" />
                    <TopPickCarouselSkeleton />
                </>
            ) : topPicks.length > 0 ? (
                <TopPickCarousel books={topPicks} onSelect={onSelect} />
            ) : (
                <p className="text-center text-lg text-muted">This month&apos;s picks are on their way.</p>
            )}
        </div>
    );
}

const monthLabel = () => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date());

/** The home page hero: tagline, notes, this month's top picks and the reading list. */
export default function Banner({ onSelectTopPick }) {
    const { isOpen: isReadingListOpen, open: openReadingList, close: closeReadingList } = useReadingList();

    return (
        <section className="mt-8 flex justify-center">
            <div className="flex w-full max-w-[1100px] flex-col items-center gap-6 sm:w-[90%] sm:gap-8 custsm:w-full lg:w-[90%]">
                <div className="flex flex-col items-center gap-6 pb-6 text-center font-semibold sm:gap-8">
                    <h1 className="max-w-[600px] text-3xl sm:text-4xl">
                        <Accent>Think</Accent> Better. <Accent>Be</Accent> Better.{" "}
                        <span className="block sm:inline">
                            <Accent>Do</Accent> Better.
                        </span>
                    </h1>
                    <p className="max-w-[350px] text-lg sm:max-w-[380px] sm:text-xl">
                        The internet&apos;s <Accent>largest</Accent> destination for <Accent>non-fiction books</Accent> that
                        will inspire you.
                    </p>
                </div>

                <div className="flex w-full flex-wrap justify-between gap-4 custmd:flex-nowrap">
                    <BannerCard
                        title="Insights & Ideas"
                        action={
                            <Button component={Link} to="/notes" variant="contained" sx={{ boxShadow: 3 }}>
                                Save me money and time
                            </Button>
                        }
                    >
                        <p className="max-w-[400px] text-lg font-semibold custlg:text-xl">
                            Access notes containing key ideas, insights and concepts from over 3,000 books for a{" "}
                            <Accent>fraction of the time and money</Accent> to read them.
                        </p>
                    </BannerCard>

                    <BannerCard title="Top 3 Picks" className="order-first items-center text-center custmd:order-none">
                        <TopPicks onSelect={onSelectTopPick} />
                        <p className="text-2xl font-semibold custlg:text-3xl">{monthLabel()}</p>
                    </BannerCard>

                    <BannerCard
                        title="Reading List"
                        action={
                            <Button
                                variant="contained"
                                onClick={isReadingListOpen ? closeReadingList : openReadingList}
                                aria-pressed={isReadingListOpen}
                                sx={{ width: 144, boxShadow: 3 }}
                            >
                                {isReadingListOpen ? "Close" : "Start"}
                            </Button>
                        }
                    >
                        <div className="text-lg font-semibold custlg:text-xl">
                            <p className="pb-1">
                                Your next <Accent>career move, inspiration or motivation</Accent> can be in one of the books
                                you choose to read.
                            </p>
                            <p className="pt-1">What are you waiting for?</p>
                        </div>
                    </BannerCard>
                </div>
            </div>
        </section>
    );
}
