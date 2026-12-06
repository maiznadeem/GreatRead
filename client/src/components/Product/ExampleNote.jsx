import CoverImage from "../ui/CoverImage";
import StoreLinks from "../ui/StoreLinks";

const ExampleNote = ({ book }) => (
    <div className="flex w-full max-w-[1080px] flex-row rounded-lg">
        <div className="flex w-full flex-col items-center justify-center sm:flex-row">
            <CoverImage
                src={book.image}
                alt={book.title}
                className="z-10 h-56 w-36 shrink-0 rounded-lg shadow-2xl sm:h-64 sm:w-44"
            />
            <div className="z-10 flex h-[80%] w-full flex-1 flex-col rounded-xl border-2 border-dashed border-gray-400 sm:flex-row sm:rounded-l-none sm:border-l-0">
                <div className="relative flex flex-row rounded-xl bg-surface sm:w-1/2 sm:rounded-l-none">
                    <div className="z-10 flex flex-col items-center justify-center px-6 py-10">
                        <p className="text-sm text-muted">&quot;{book.quote}&quot;</p>
                        <StoreLinks book={book} className="absolute bottom-2" />
                    </div>
                </div>
                <div className="flex w-full flex-col items-start justify-center p-4 pr-2">
                    <h2 className="font-semibold">Highlights</h2>
                    <div className="scrollbar-themed h-[200px] w-full overflow-y-auto">
                        <ul className="mr-2 list-inside list-disc">
                            {book.notes.map((note) => (
                                <li key={note} className="text-xs">
                                    {note}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default ExampleNote;
