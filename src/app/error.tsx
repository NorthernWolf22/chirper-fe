//error.tsx page handles situations where the chirp feed cannot be retrieved e.g.
//laravel BE not running
//api is unavailable
//the request unexpectedly fails

"use client";

import { JSX } from "react";

//The digest property is an optional identifier that extends the error type. Next.js can attach it to an error originating on the server.
//In production, Next.js doesn't expose detailed server error information to the browser, partly for security reasons. The digest provides an identifier that can help correlate the error displayed in the browser with the corresponding server-side logs, it is not intended to display to the user.
//reset - a function that attempts to render the route segment again.
type ErrorProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

//error - the error that was thrown.
export default function Error({
    error,
    reset,
}: ErrorProps): JSX.Element {
    console.log('Unable to load the chirps', error);
    return (
        <section className="mod-space-sm">
            <div className="cont">
                <div className="">
                    <div className="">
                        <h1 className="h1">Something went wrong!</h1>
                        <p>Unable to load the chirps. Please try again.</p>

                        <button type="button" className="btn mt-5" onClick={reset}>
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}