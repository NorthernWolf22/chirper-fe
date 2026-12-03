"use client"

import { useAuth } from '@/context/AuthContext';
import type { Chirp } from '@/types/chirp';
import Link from 'next/link';


type ChirpActionsProps = {
    chirp: Chirp;
};

export default function ChirpActions({
    chirp
}: ChirpActionsProps) {
    const { user } = useAuth();
    //check if the current user's id matches the id of the user who created the original chirp. It can only be edited/deleted by the user who created it.
    const isOwner: boolean = user !== null && user.id === chirp.user.id;

    //if the current user is not authorised to edit or delete the chirp return an empty fragment
    if(!isOwner) {
        return <></>;
    }

    return(
        <div className='mt-3'>
            <Link href={`/chirps/${chirp.id}/edit`} className='a--btn'>
                Edit
            </Link>
        </div>
    );
}