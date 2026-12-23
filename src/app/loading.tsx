import LoadingSpinner from "@/components/LoadingSpinner";
import { JSX } from "react";

//loading.tsx for displaying a loading UI while a page route's content is being rendered.
//next.js autumatically recognises the file name and when the homepage is waiting for the async server component to receive a response from the getChirps request then Next.js can display the loading. 

export default function Loading(): JSX.Element {
    return (
        <section className="mod-space-sm">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                    <div className="col-span-4 sm:col-span-12">
                        <div className="flex justify-center items-center flex-col min-h-[calc(100vh-73px)]">
                            <LoadingSpinner />
                            <h2 className="h2 mt-10">Loading...</h2>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}