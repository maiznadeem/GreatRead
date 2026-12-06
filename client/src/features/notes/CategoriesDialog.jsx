import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import CategoryChips from "../catalogue/CategoryChips";
import { useCategories } from "../catalogue/useCatalog";
import { useNotes } from "./NotesContext";

function statusText(plan, picked) {
    if (plan.minCategories === plan.maxCategories) return `Pick ${plan.maxCategories} ${plan.maxCategories === 1 ? "category" : "categories"}.`;
    return `Pick ${plan.minCategories} to ${plan.maxCategories} categories (${picked} picked).`;
}

// The chips. Lives inside the dialog, so it mounts on each open and a failed load is retried.
function CategoryPicker({ selected, onToggle, isDisabled }) {
    const { categories, isLoading, error } = useCategories();

    if (error) {
        return (
            <Typography role="alert" color="error">
                We couldn&apos;t load the categories. Please close this and try again.
            </Typography>
        );
    }
    return (
        <CategoryChips
            categories={categories}
            isLoading={isLoading}
            selected={selected}
            onToggle={onToggle}
            isDisabled={isDisabled}
            label="Categories for your plan"
        />
    );
}

// Lets the buyer choose the categories their plan covers.
export default function CategoriesDialog({ openModal, handleModalClose, handleCategoryConfirm }) {
    const { plan, notesCategories, setNotesCategories } = useNotes();

    if (!plan) return null;

    const picked = notesCategories.length;
    const canConfirm = picked >= plan.minCategories;

    const toggleCategory = (name) => {
        setNotesCategories((current) => {
            if (current.includes(name)) return current.filter((item) => item !== name);
            return current.length < plan.maxCategories ? [...current, name] : current;
        });
    };

    const isDisabled = (category) => picked >= plan.maxCategories && !notesCategories.includes(category.name);

    return (
        <Dialog open={openModal} onClose={handleModalClose} maxWidth="md" fullWidth aria-labelledby="categories-title">
            <DialogTitle id="categories-title">Choose your categories</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ alignItems: "center", pt: 1 }}>
                    <CategoryPicker selected={notesCategories} onToggle={toggleCategory} isDisabled={isDisabled} />
                    <Typography
                        role="status"
                        variant={canConfirm ? "body1" : "subtitle2"}
                        color={canConfirm ? "text.secondary" : "error"}
                    >
                        {statusText(plan, picked)}
                    </Typography>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
                <Button variant="contained" disabled={!canConfirm} onClick={handleCategoryConfirm}>
                    Confirm
                </Button>
                <Button onClick={handleModalClose}>Cancel</Button>
            </DialogActions>
        </Dialog>
    );
}
