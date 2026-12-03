import type { Chirp } from "@/types/chirp";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCrow } from '@fortawesome/free-solid-svg-icons';
import Link from "next/link";
import ChirpActions from "@/app/chirps/ChirpActions";

type ChirpCompProps = {
    chirp: Chirp;
};

export default function ChirpComp({ chirp }: ChirpCompProps): React.JSX.Element {
    return (
        <article className="shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] mb-5 p-5 hover:bg-zinc-100">
            <div className="relative isolate">
                <header className="">
                    <p>
                        <Link href={`/chirps/${chirp.id}`} className="text-greyscale-700 no-underline">
                            <FontAwesomeIcon icon={faCrow} className="text-green-500 inline-block mr-3" width={30} height={30} />
                            <span className="inset-0"></span>
                            <span className="text-sm text-greyscale-700 mr-2.5">Post by {chirp.user.name}</span>
                            <span> | </span>
                            <time className="text-sm text-greyscale-700 ml-2.5" dateTime={chirp.created_at}>
                                {/* JS provides a built-in Intl.DateEtc api for formatting dates according to locale */}
                                {new Intl.DateTimeFormat('en-GB', {
                                    dateStyle: 'medium'
                                }).format(new Date(chirp.created_at))}
                            </time>
                        </Link>
                    </p>
                </header>
                <p className="body mt-3">{chirp.message}</p>
                <ChirpActions chirp={chirp} />
            </div>
        </article>
    );
}