export default function Step1({ name, onNameChange }) {
    return (
        <>
            <h2 className="text-center text-xl font-semibold text-ink sm:text-2xl">
                {name.trim() !== "" ? `Hi, ${name}` : "Create your reading goal"}
            </h2>
            <label htmlFor="reading-list-name" className="sr-only">
                Your name
            </label>
            <input
                id="reading-list-name"
                type="text"
                autoFocus
                autoComplete="given-name"
                value={name}
                onChange={(event) => onNameChange(event.target.value)}
                placeholder="Enter your name..."
                className="w-[80%] max-w-[400px] rounded-md border border-muted bg-white px-3 py-2 text-ink focus:outline-hidden focus:ring-2 focus:ring-primary/50 sm:w-[70%] sm:px-4"
            />
            <p className="max-w-[500px] text-center text-sm text-ink">
                You will be able to download it as a PDF and/or share it on your LinkedIn.
            </p>
        </>
    );
}
