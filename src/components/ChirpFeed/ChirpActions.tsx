"use client"

import { useAuth } from '@/context/AuthContext';
import { apiRequest, getCsrfCookie } from '@/lib/api';
import type { Chirp } from '@/types/chirp';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JSX, useState } from 'react';


type ChirpActionsProps = {
    chirp: Chirp;
};

export default function ChirpActions({
    chirp
}: ChirpActionsProps): JSX.Element {
    const { user, refreshUser } = useAuth();
    const router = useRouter();
    const [isConfirming, setIsConfirming] = useState<boolean>(false);
    const [formError, setFormError] = useState<string | null>(null); //stores BE general error message or network errors from the laravel
    const [loading, setLoading] = useState<boolean>(false);

    //check if the current user's id matches the id of the user who created the original chirp. It can only be edited/deleted by the user who created it.
    const isOwner: boolean = user !== null && user.id === chirp.user.id;

    async function handleDelete(): Promise<void> {
        setFormError(null);
        setLoading(true);

        try {
            //retrieve the CSRF cookie from Laravel
            await getCsrfCookie();
 
            const response = await apiRequest(`/chirps/${chirp.id}`, {
                method: 'DELETE'
            })

            //if the request received a response but the res indicated the request was refused by laravel specifically for status 401 which indicates that the laravel session for the current authenticated user has timed out
            if (response.status === 401) {
                //updates the user context to remove the authenticated user who has been timed out. 
                await refreshUser();

                //informs the user that their session has expired.
                setFormError('Your session has expired, please log in again.');
                return;
            }

            //if the request received a response but the res indicated that the request was refused by laravel specifically for status 403 (forbidden) which nidicated that the user is authenticated but that they are not authorised to edit this chirp (it is not their chirp).
            if (response.status === 403) {
                //informs the user that they cannot edit someone elses chirp.
                setFormError('You are not authorised to edit this chirp.');
                return;
            }

            if (!response.ok) {
                setFormError('Could not delete the chirp.');
                return;
            }

            router.push('/'); //if update is successful return the user to the homepage
        } catch (error) {
            //if a network error occurs e.g. BE not running 
            console.log('Failed to delete chirp: ', error); //the real general error received from laravel is logged for the dev
            setFormError('Unable to delete your chirp. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        }
    }

    return (
        <div className='relative mt-3 z-10'>
            {(isOwner && !isConfirming) && (
                <>
                    <Link
                        href={`/chirps/${chirp.id}/edit`}
                        className='a--btn'
                    >
                        Edit
                    </Link>
                    <button
                        type='button'
                        className='ml-5' 
                        onClick={() => setIsConfirming(true)}
                    >
                        Delete
                    </button>
                </>
            )}

            {isConfirming &&
                <div>
                    {isOwner &&
                        <p
                            className='mt-3 mb-1.5 text-danger-600'
                        >
                            Are you sure you want to delete this chirp?
                        </p>
                    }

                    {formError && (
                        <p
                            role='alert'
                            className='validation-msg validation-msg--error'
                        >
                            {formError}
                        </p>
                    )}

                    <button
                        type='button'
                        onClick={() => setIsConfirming(false)}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    {isOwner && (
                        <>
                            <button
                                type='button'
                                className='ml-5'
                                onClick={handleDelete}
                                disabled={loading}
                            >
                                {loading ? 'Deleting' : 'Confirm delete'}
                            </button>
                        </>
                    )}
                </div>
            }
        </div>
    );
}