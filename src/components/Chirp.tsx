import type { Chirp } from "@/types/chirp";

type ChirpCompProps = {
    chirp: Chirp;
};

export default function ChirpComp({ chirp }: ChirpCompProps): React.JSX.Element {
    return (
        <article className="border mb-5 p-5">
            <header>
                <p className="body">Post by {chirp.user.name}</p>
                <time dateTime={chirp.created_at}>
                    {/* JS provides a built-in Intl.DateEtc api for formatting dates according to locale */}
                    {new Intl.DateTimeFormat('en-GB', {
                        dateStyle: 'medium'
                    }).format(new Date(chirp.created_at))}
                </time>
            </header>
                <p className="body">{chirp.message}</p>
        </article>
    );
}