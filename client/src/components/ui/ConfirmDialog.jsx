import { useId } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

/**
 * A small confirmation dialog. Give it a `cancelLabel` to ask a yes/no question;
 * leave it out for a notice with a single OK-style button.
 */
export default function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel, onConfirm, onClose }) {
    const titleId = useId();
    return (
        <Dialog open={open} onClose={onClose} aria-labelledby={titleId}>
            <DialogTitle id={titleId}>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{children}</DialogContentText>
            </DialogContent>
            <DialogActions>
                {cancelLabel && <Button onClick={onClose}>{cancelLabel}</Button>}
                <Button variant="contained" onClick={onConfirm} autoFocus>
                    {confirmLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
