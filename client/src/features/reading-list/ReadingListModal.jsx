import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import { useReadingList } from "./ReadingListContext";
import Shelf from "./Shelf";

const MODAL_SX = { display: "flex", alignItems: "center", justifyContent: "center", m: 2 };
const SCROLLER_SX = {
    width: "100%",
    maxWidth: 680,
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: 3,
    outline: "none",
};

/** The shelf in a scrollable modal, for pages other than home. */
export default function ReadingListModal({ open, onClose }) {
    const { details } = useReadingList();

    return (
        <Modal open={open} onClose={onClose} sx={MODAL_SX}>
            <Box tabIndex={-1} sx={SCROLLER_SX}>
                {details && <Shelf />}
            </Box>
        </Modal>
    );
}
