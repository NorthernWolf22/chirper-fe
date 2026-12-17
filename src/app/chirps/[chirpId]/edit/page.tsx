import type { JSX } from 'react';
import { notFound } from 'next/navigation';
import { getChirp } from '@/lib/chirps';
import type { Chirp } from '@/types/chirp';
import EditChirpForm from '@/components/EditChirpForm';
import type { User } from '@/types/user';
import { getAuthenticatedUser } from '@/lib/server-api';
import FadeInAnimation from '@/components/FadeInAnimation';

type EditChirpPageProps = {
    params: Promise<{
        chirpId: string;
    }>;
};

export default async function EditChirpPage({
    params,
}: EditChirpPageProps): Promise<JSX.Element> {
    const { chirpId } = await params;

    //attempt to retrieve the requested chirp 
    const chirp: Chirp | null = await getChirp(chirpId);

    //if user visits route to edit a specific chirp that does not exist render the scoped not-found.tsx 
    if (!chirp) {
        notFound();
    }

    //attempts to retrieve the currently authenticated user  
    const user: User | null = await getAuthenticatedUser();

    //if there is no authenticated user or the currently authenticated user does not own the chirp render the scoped not-found.tsx page.  
    if(!user || user.id !== chirp.user.id ) {
        notFound();
    }

    return (
        <FadeInAnimation>
            <section className='mod-space-md'>
                <div className='cont'>
                    <div className='grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10'>
                        <div className='col-span-4 sm:col-span-7'>
                            <h1 className='h2 mb-5'>Edit Chirp</h1>

                            <EditChirpForm chirp={chirp} />
                        </div>
                    </div>
                </div>
            </section>
        </FadeInAnimation>
    );
}