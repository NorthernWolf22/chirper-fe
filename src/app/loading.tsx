//loading.tsx for displaying a loading UI while a page route's content is being rendered.
//next.js autumatically recognises the file name and when the homepage is waiting for the async server component to receive a response from the getChirps request then Next.js can display the loading. 

export default function Loading() {
    return (
        <section className="mod-space-sm">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                    <div className="col-span-4 sm:col-span-12">
                        <p className="body">Loading chirps...</p>
                    </div>
                </div>
            </div>
        </section>
    );
}