//global not-found page renders when a user attempts to navigate to a dynamic route parameter that does not exist e.g. /chirps/create/does-not-exist

import Link from "next/link";
import { JSX } from "react";

export default function NotFound(): JSX.Element {
    return (
        <section className="mod-space-md">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                    <div className="col-span-4 sm:col-span-7">
                        <h1 className="h1 mb-5">Page not found</h1>
                        <p>The page you&apos;re looking for could not be found.</p>
                        <Link href="/" type="button" className="a--btn mt-5">
                            Return to homepage
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}