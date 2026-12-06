import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import Book3D from "../../components/Book3D";
import StoreLinks from "../../components/StoreLinks";

const COVER_SIZE = { width: { xs: 144, sm: 176 }, height: { xs: 224, sm: 256 } };
const FRAME_SX = {
    zIndex: 1,
    flex: 1,
    width: "100%",
    height: "80%",
    flexDirection: { xs: "column", sm: "row" },
    border: 2,
    borderStyle: "dashed",
    borderColor: "grey.400",
    borderRadius: 3,
    borderLeftWidth: { sm: 0 },
    borderTopLeftRadius: { sm: 0 },
    borderBottomLeftRadius: { sm: 0 },
};
const QUOTE_SX = {
    position: "relative",
    width: { sm: "50%" },
    px: 3,
    py: 5,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 3,
    borderTopLeftRadius: { sm: 0 },
    borderBottomLeftRadius: { sm: 0 },
    boxShadow: "none",
};
const NOTES_SX = {
    height: 200,
    width: "100%",
    overflowY: "auto",
    scrollbarWidth: "thin",
    m: 0,
    pl: 2.5,
    pr: 1,
    listStyle: "disc",
};

// One example of the notes a book produces: its cover, a quote, and the highlights.
export default function ExampleNote({ book }) {
    return (
        <Stack sx={{ width: "100%", maxWidth: 1080, alignItems: "center", justifyContent: "center", flexDirection: { xs: "column", sm: "row" } }}>
            <Book3D src={book.image} alt={book.title} {...COVER_SIZE} sx={{ zIndex: 1, mr: { sm: 2 } }} />
            <Stack sx={FRAME_SX}>
                <Paper variant="surface" sx={QUOTE_SX}>
                    <Typography variant="body2" color="text.secondary">
                        &quot;{book.quote}&quot;
                    </Typography>
                    <Box sx={{ position: "absolute", bottom: 8 }}>
                        <StoreLinks book={book} />
                    </Box>
                </Paper>
                <Stack sx={{ width: "100%", alignItems: "flex-start", justifyContent: "center", p: 2, pr: 1 }}>
                    <Typography variant="subtitle2" component="h3">
                        Highlights
                    </Typography>
                    <Box component="ul" sx={NOTES_SX}>
                        {book.notes.map((note) => (
                            <Typography key={note} component="li" variant="caption" sx={{ display: "list-item" }}>
                                {note}
                            </Typography>
                        ))}
                    </Box>
                </Stack>
            </Stack>
        </Stack>
    );
}
