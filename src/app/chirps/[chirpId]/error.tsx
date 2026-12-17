"use client";

type ErrorProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function Error({
    error,
    reset,
}: ErrorProps) {
    console.log('Unable to load this chirp', error);
    return (
        <section className="mod-space-md">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                    <div className="col-span-4 sm:col-span-7">
                        <h1 className="h1 mb-5">Something went wrong!</h1>
                        <p>Unable to load this Chirp. Please try again.</p>

                        <button type="button" onClick={reset} className="mt-5">
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}