import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PDFDownloadLink } from "@react-pdf/renderer";
import Logo from "../../../assets/logos/Logo.svg";
import { useReadingList } from "../ReadingListContext";
import Book3D from "../../../components/Book3D";
import StoreLinks from "../../../components/StoreLinks";
import PDFFile from "./PDFFile";

const CONTENT_SX = {
};
const COVER_SIZE = { width: { xs: 128, sm: 176 }, height: { xs: 208, sm: 288 } };

/** Preview of the PDF, with a download link. */
export default function PDFModal({ open, onClose }) {
    const { details, books } = useReadingList();
    const { name, period } = details;

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="pdf-preview-title">
            <DialogTitle id="pdf-preview-title" align="center">
                Your Bookshelf Preview
            </DialogTitle>
            <DialogContent dividers sx={CONTENT_SX}>
                <Stack spacing={2}>
                    <Box component="img" src={Logo} alt="Great Read" sx={{ height: 80, alignSelf: "flex-start" }} />
                    <Typography>
                        Hi <strong>{name}</strong>, your reading length is <strong>{period}</strong> and you have
                        selected <strong>{books.length === 1 ? "1 book" : `${books.length} books`}</strong>.
                    </Typography>
                    <Box component="ul" sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2, m: 0, p: 0, listStyle: "none" }}>
                        {books.map((book) => (
                            <Stack component="li" key={book._id} spacing={1} sx={{ alignItems: "center" }}>
                                <Book3D src={book.image} alt={book.title} {...COVER_SIZE} />
                                <StoreLinks book={book} />
                            </Stack>
                        ))}
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ justifyContent: "center" }}>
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
