"use client"

import { useAuth } from '@/context/AuthContext';
import { apiRequest, getCsrfCookie } from '@/lib/api';
import type { Chirp } from '@/types/chirp';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';


type ChirpActionsProps = {
    chirp: Chirp;
};

export default function ChirpActions({
    chirp
}: ChirpActionsProps) {
    const { user } = useAuth();
    const router = useRouter();
    const [isConfirming, setIsConfirming] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    //check if the current user's id matches the id of the user who created the original chirp. It can only be edited/deleted by the user who created it.
    const isOwner: boolean = user !== null && user.id === chirp.user.id;

    //if the current user is not authorised to edit or delete the chirp return an empty fragment
    if(!isOwner) {
        return <></>;
    }

    async function handleDelete(): Promise<void> {
        try {
            await getCsrfCookie();

            const response = await apiRequest(`/chirps/${chirp.id}`, {
                method: 'DELETE'
            })

            if(!response.ok) {
                throw new Error('Could not delete the chirp.');
            }

            setLoading(true);
            router.push('/');
        } catch(error) {
            console.log('Failed to delete chirp: ', error);
            setError('Unable to delete your chirp. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return(
        <div className='mt-3'>
            <Link href={`/chirps/${chirp.id}/edit`} className='a--btn'>
                Edit
            </Link>
            <button type='button' className='btn ml-5' onClick={() => setIsConfirming(true)}>
                Delete
            </button>

            { isConfirming &&
                <div>
                    <p className='body'>Are you sure you want to delete this chirp?</p>

                    <button type='button' className='btn' onClick={() => setIsConfirming(false)} disabled={loading}>Cancel</button>
                    <button type='button' className='btn' onClick={handleDelete} disabled={loading}>{ loading ? 'Deleting...' : 'Confirm delete'}</button>
                    {
                        error && (
                            <p className='body' role='alert'>{error}</p>
                        )
                    }
                </div>
            }
        </div>
    );
}