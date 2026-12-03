import type { JSX } from 'react';
import { notFound } from 'next/navigation';

import { getChirp } from '@/lib/chirps';
import type { Chirp } from '@/types/chirp';
import EditChirpForm from '@/components/EditChirpForm';

type EditChirpPageProps = {
    params: Promise<{
        chirpId: string;
    }>;
};

export default async function EditChirpPage({
    params,
}: EditChirpPageProps): Promise<JSX.Element> {
    const { chirpId } = await params;

    const chirp: Chirp | null = await getChirp(chirpId);

    //if user visits route to edit a specific chirp that does not exist render the scoped not-found.tsx 
    if (!chirp) {
        notFound();
    }

    return (
        <section className='mod-space-md'>
            <div className='cont'>
                <div className='grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10'>
                    <div className='col-span-4 sm:col-span-7'>
                        <h1 className='h1 mb-5'>Edit Chirp</h1>

                        <EditChirpForm chirp={chirp} />
                    </div>
                </div>
            </div>
        </section>
    );
}