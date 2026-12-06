import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import { PDFDownloadLink } from "@react-pdf/renderer";
import Logo from "../../../assets/logos/Logo.svg";
import { useReadingList } from "../../../context/ReadingListContext";
import CoverImage from "../../ui/CoverImage";
import StoreLinks from "../../ui/StoreLinks";
import PDFFile from "./PDFFile";

/** Preview of the PDF, with a download link. */
export default function PDFModal({ open, onClose }) {
    const { details, books } = useReadingList();
    const { name, period } = details;

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="pdf-preview-title">
            <DialogTitle id="pdf-preview-title" align="center">
                Your Bookshelf Preview
            </DialogTitle>
            <DialogContent dividers className="scrollbar-themed">
                <div className="flex flex-col gap-4">
                    <img src={Logo} alt="Great Read" className="h-20 self-start" />
                    <p className="text-ink">
                        Hi <strong>{name}</strong>, your reading length is <strong>{period}</strong> and you have
                        selected <strong>{books.length === 1 ? "1 book" : `${books.length} books`}</strong>.
                    </p>
                    <ul className="grid grid-cols-2 gap-4">
                        {books.map((book) => (
                            <li key={book._id} className="flex flex-col items-center gap-2">
                                <CoverImage
                                    src={book.image}
                                    alt={book.title}
                                    className="h-52 w-32 shadow-lg sm:h-72 sm:w-44"
                                />
                                <StoreLinks book={book} />
                            </li>
                        ))}
                    </ul>
                </div>
            </DialogContent>
            <DialogActions className="justify-center!">
                <PDFDownloadLink
                    document={<PDFFile name={name} period={period} books={books} />}
                    fileName={`${name}'s Reading List`}
                >
                    {({ loading }) => (
                        <Button variant="contained" disabled={loading}>
                            {loading ? "Fetching..." : "Download"}
                        </Button>
                    )}
                </PDFDownloadLink>
            </DialogActions>
        </Dialog>
    );
}
