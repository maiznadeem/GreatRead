import Modal from "@mui/material/Modal";
import { useReadingList } from "../../context/ReadingListContext";
import Shelf from "./Shelf";

/** The shelf in a scrollable modal, for pages other than home. */
export default function ReadingListModal({ open, onClose }) {
    const { details } = useReadingList();

    return (
        <Modal open={open} onClose={onClose} sx={{ display: "flex", alignItems: "center", justifyContent: "center", m: 2 }}>
            <div
                tabIndex={-1}
                className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-xl outline-hidden scrollbar-themed"
            >
                {details && <Shelf />}
            </div>
        </Modal>
    );
}
