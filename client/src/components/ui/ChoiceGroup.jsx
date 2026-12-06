/**
 * Radio buttons styled as pills. The native inputs stay in the page (visually hidden),
 * so keyboard and screen-reader behaviour is the browser's own.
 */
export default function ChoiceGroup({ name, label, options, value, onChange, className = "" }) {
    return (
        <fieldset className={`grid gap-2 ${className}`}>
            {label && <legend className="sr-only">{label}</legend>}
            {options.map((option) => {
                const checked = option.value === value;
                return (
                    <label
                        key={option.value}
                        className={`cursor-pointer rounded-md px-4 py-2 text-center text-sm shadow-md transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary/60 ${
                            checked ? "bg-primary text-white" : "bg-white text-ink hover:bg-primary/10"
                        }`}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={checked}
                            onChange={() => onChange(option.value)}
                            className="sr-only"
                        />
                        {option.label}
                    </label>
                );
            })}
        </fieldset>
    );
}
