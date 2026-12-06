import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import CategoryChips from "../Category/CategoryChips";
import { useCategories } from "../../hooks/useCatalog";
import { useNotes } from "../../context/NotesContext";

function statusText(plan, picked) {
    if (plan.minCategories === plan.maxCategories) return `Pick ${plan.maxCategories} ${plan.maxCategories === 1 ? "category" : "categories"}.`;
    return `Pick ${plan.minCategories} to ${plan.maxCategories} categories (${picked} picked).`;
}

// The chips. Lives inside the dialog, so it mounts on each open and a failed load is retried.
function CategoryPicker({ selected, onToggle, isDisabled }) {
    const { categories, isLoading, error } = useCategories();

    if (error) {
        return (
            <p role="alert" className="text-danger">
                We couldn&apos;t load the categories. Please close this and try again.
            </p>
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
            className="pt-2"
        />
    );
}

// Lets the buyer choose the categories their plan covers.
const CategoriesModal = ({ openModal, handleModalClose, handleCategoryConfirm }) => {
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
            <DialogContent className="flex flex-col items-center gap-4">
                <CategoryPicker selected={notesCategories} onToggle={toggleCategory} isDisabled={isDisabled} />
                <p role="status" className={canConfirm ? "text-muted" : "font-semibold text-danger"}>
                    {statusText(plan, picked)}
                </p>
            </DialogContent>
            <DialogActions className="justify-center pb-4">
                <Button variant="contained" disabled={!canConfirm} onClick={handleCategoryConfirm}>
                    Confirm
                </Button>
                <Button onClick={handleModalClose}>Cancel</Button>
            </DialogActions>
        </Dialog>
    );
};

export default CategoriesModal;
