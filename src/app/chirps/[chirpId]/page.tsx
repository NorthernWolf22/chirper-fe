import type { JSX } from 'react';
import { getChirp } from '@/lib/chirps';
import type { Chirp } from '@/types/chirp';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ChirpComp from "@/components/ChirpFeed/Chirp";
import FadeInAnimation from '@/components/FadeInAnimation';

type ChirpPageProps = {
    params: Promise<{
        chirpId: string;
    }>;
};

export default async function ChirpPage({
    params,
}: ChirpPageProps): Promise<JSX.Element> {
    const { chirpId } = await params;

    const chirp: Chirp | null = await getChirp(chirpId);

    //if user visits route for a chirp that does not exist render the not-found.tsx 
    if(!chirp) {
        notFound();
    }

    return (
        <FadeInAnimation>
            <section className="mod-space-md">
                <div className="cont">
                    <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                        <div className="col-span-4 sm:col-span-7">
                            <h1 className="h2 mb-5">Chirp</h1>

                            <ChirpComp chirp={chirp} />

                            <Link href="/" className='a--btn mt-5'>
                                Back
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </FadeInAnimation>
    );
}