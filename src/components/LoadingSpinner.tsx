"use client";

import { JSX } from "react";

export default function LoadingSpinner(): JSX.Element {
    return (
        <div
            className="w-40 h-40 rounded-full border-10 border-gray-200 border-t-green-600 animate-spin"
            role="status"
            aria-label="Loading"
        >
             <span className="sr-only">Loading...</span>
        </div>
    );
}