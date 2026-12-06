import { useState } from "react";
import waves from "../../assets/backgrounds/waves.png";
import enabled from "../../assets/buttons/enabled.svg";
import disabled from "../../assets/buttons/disabled.svg";
import { useReadingList } from "../../context/ReadingListContext";
import { SELECTION } from "../../constants/readingList";
import Step1 from "./StepperContent/Step1";
import Step2 from "./StepperContent/Step2";
import Step3 from "./StepperContent/Step3";
import Step4 from "./StepperContent/Step4";

const STEP_COUNT = 4;
const MAX_NAME_LENGTH = 40;

const titleCase = (text) =>
    text
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

const arrowButton =
    "rounded-full transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40";

/** The four-step wizard that collects the reader's name, period, goal and how they will choose books. */
export default function ReadingListForm() {
    const { setDetails } = useReadingList();
    const [step, setStep] = useState(1);
    const [name, setName] = useState("");
    const [period, setPeriod] = useState("1 week");
    const [goal, setGoal] = useState(1);
    const [selectionChoice, setSelectionChoice] = useState(SELECTION.CHOOSE_FOR_ME);

    const canContinue = step !== 1 || name.trim() !== "";
    const isLastStep = step === STEP_COUNT;

    const handleNameChange = (value) => setName(titleCase(value).slice(0, MAX_NAME_LENGTH));

    // Next, Enter and the last step's button all submit the form.
    const handleSubmit = (event) => {
        event.preventDefault();
        if (!canContinue) return;
        if (isLastStep) setDetails({ name: name.trim(), period, goal, selectionChoice });
        else setStep(step + 1);
    };

    return (
        <div
            className="w-full rounded-xl bg-surface px-6 py-3 sm:px-8"
            style={{ backgroundImage: `url(${waves})`, backgroundPosition: "left top", backgroundSize: "600px" }}
        >
            <form onSubmit={handleSubmit}>
                <div className="flex flex-col items-center gap-4 py-4 sm:py-8">
                    {step === 1 && <Step1 name={name} onNameChange={handleNameChange} />}
                    {step === 2 && <Step2 name={name} period={period} onPeriodChange={setPeriod} />}
                    {step === 3 && <Step3 name={name} period={period} goal={goal} onGoalChange={setGoal} />}
                    {step === 4 && (
                        <Step4
                            name={name}
                            goal={goal}
                            selectionChoice={selectionChoice}
                            onSelectionChange={setSelectionChoice}
                        />
                    )}
                </div>
                <div className="flex w-full justify-between">
                    {step > 1 && (
                        <button
                            type="button"
                            aria-label="Previous step"
                            onClick={() => setStep(step - 1)}
                            className={arrowButton}
                        >
                            <img src={disabled} alt="" className="size-8" />
                        </button>
                    )}
                    <button
                        type="submit"
                        aria-label={isLastStep ? "Create my reading list" : "Next step"}
                        disabled={!canContinue}
                        className={`ml-auto ${arrowButton}`}
                    >
                        <img src={enabled} alt="" className="size-8" />
                    </button>
                </div>
            </form>
        </div>
    );
}
