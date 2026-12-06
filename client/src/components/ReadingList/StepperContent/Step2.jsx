import ChoiceGroup from "../../ui/ChoiceGroup";

const PERIODS = [
    { value: "1 week", label: "1 Week" },
    { value: "1 month", label: "1 Month" },
    { value: "6 months", label: "6 Months" },
    { value: "1 year", label: "1 Year" },
];

export default function Step2({ name, period, onPeriodChange }) {
    return (
        <>
            <h2 className="text-center text-xl font-semibold text-ink sm:text-2xl">
                Hi {name}, what is the time period for your reading list goal?
            </h2>
            <ChoiceGroup
                name="timePeriod"
                label="Time period"
                options={PERIODS}
                value={period}
                onChange={onPeriodChange}
                className="w-full max-w-[230px] grid-cols-2"
            />
        </>
    );
}
