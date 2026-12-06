import { SELECTION } from "../../../constants/readingList";
import ChoiceGroup from "../../ui/ChoiceGroup";

const OPTIONS = [
    { value: SELECTION.CHOOSE_FOR_ME, label: "Choose for me*" },
    { value: SELECTION.SELF, label: "I'll choose" },
];

export default function Step4({ name, goal, selectionChoice, onSelectionChange }) {
    return (
        <>
            <h2 className="text-center text-xl font-semibold text-ink sm:text-2xl">
                Hi {name}, how would you like to select {goal === 1 ? "1 book" : `${goal} books`}?
            </h2>
            <ChoiceGroup
                name="selectionChoice"
                label="How to select books"
                options={OPTIONS}
                value={selectionChoice}
                onChange={onSelectionChange}
                className="w-full max-w-[140px] sm:max-w-[280px] sm:grid-cols-2"
            />
            <p className="max-w-[500px] text-center text-sm text-ink">
                *You will have the option to choose the categories before your shelf is stacked for you.
            </p>
        </>
    );
}
