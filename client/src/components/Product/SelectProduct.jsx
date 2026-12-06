import { PLAN_LIST } from "../../constants/plans";

const BUTTON =
    "flex w-full flex-col items-center justify-center rounded-2xl border border-primary px-4 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-lg";

// The plan picker. Clicking the chosen plan again deselects it.
const SelectProduct = ({ planId, handlePlanClick }) => (
    <div className="flex w-full flex-col items-center justify-center gap-4 rounded-xl bg-surface p-8 shadow-lg">
        <p className="max-w-[500px] text-center text-xl">
            Unlock <span className="text-primary">5 to 8 pivotal insights, ideas, or concepts</span> extracted word by word from any book.
        </p>
        <div role="group" aria-label="Choose a plan" className="flex w-full max-w-[200px] flex-col gap-2 sm:max-w-none sm:flex-row sm:gap-4">
            {PLAN_LIST.map((plan) => {
                const selected = plan.id === planId;
                return (
                    <button
                        key={plan.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handlePlanClick(plan.id)}
                        className={`${BUTTON} ${selected ? "bg-primary text-white shadow-inner" : "bg-canvas text-ink hover:bg-primary/10"}`}
                    >
                        <span>Any {plan.books} books from</span>
                        <span>{plan.categoryLabel}</span>
                        <span>{plan.price}</span>
                    </button>
                );
            })}
        </div>
        <p className="max-w-[500px] text-center text-sm">Downloadable as: PDF and Word</p>
    </div>
);

export default SelectProduct;
