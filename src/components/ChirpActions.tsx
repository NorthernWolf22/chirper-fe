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
    const { user, refreshUser } = useAuth();
    const router = useRouter();
    const [isConfirming, setIsConfirming] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    //check if the current user's id matches the id of the user who created the original chirp. It can only be edited/deleted by the user who created it.
    const isOwner: boolean = user !== null && user.id === chirp.user.id;

    //if the current user is not authorised to edit or delete the chirp return an empty fragment

    async function handleDelete(): Promise<void> {
        setLoading(true);
        setError(null);

        try {
            await getCsrfCookie();

            const response = await apiRequest(`/chirps/${chirp.id}`, {
                method: 'DELETE'
            })

            //if the request received a response but the res indicated the request  was refused by laravel specifically for status 401 which indicates that the laravel session for the current authenticated user has timed out
            if(response.status === 401) {
                //updates the user context to remove the authenticated user who has been timed out. 
                await refreshUser();

                //informs the user that their session has expired.
                setError('Your session has expired, please log in again.');
                return;
            }

            //if the request received a response but the res indicated that the request was refused by laravel specifically for status 403 (forbidden) which nidicated that the user is authenticated but that they are not authorised to edit this chirp (it is not their chirp).
            if(response.status === 403) {
                //informs the user that they cannot edit someone elses chirp.
                setError('You are not authorised to edit this chirp.');
                return;
            }

            if(!response.ok) {
                throw new Error('Could not delete the chirp.');
            }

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
            {
                isOwner && (
                    <>
                        <Link href={`/chirps/${chirp.id}/edit`} className='a--btn'>
                            Edit
                        </Link>
                        <button type='button' className='btn ml-5' onClick={() => setIsConfirming(true)}>
                            Delete
                        </button>
                    </>
                )
            }

            { isConfirming &&
                <div>
                    { 
                        isOwner &&
                        <p className='body mt-3 mb-1.5'>Are you sure you want to delete this chirp?</p>                    
                    }

                    {
                        error && (
                            <p className='body' role='alert'>{error}</p>
                        )
                    }
                    
                    <button type='button' className='btn' onClick={() => setIsConfirming(false)} disabled={loading}>Cancel</button>

                    {
                        isOwner && (
                            <>
                                <button type='button' className='btn ml-5' onClick={handleDelete} disabled={loading}>{ loading ? 'Deleting...' : 'Confirm delete'}</button>
                            </>
                        )
                    }
                </div>
            }
        </div>
    );
}