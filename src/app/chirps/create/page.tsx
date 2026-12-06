"use client"

import { apiRequest, getCsrfCookie } from "@/lib/api";
import { chirpFormSchema, type ChirpFormData } from "@/lib/validation";
import { useState } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/context/AuthContext";


export default function CreateChirpPage() {
    const { refreshUser } = useAuth();
    const router = useRouter();
    const [formData, setFormData] = useState<ChirpFormData>({
        message: ""
    });

    const [error, setError] = useState<string | null>(null); //BE laravel error messages for specific form fields (e.g. fails message validation set on the BE.
    const [loading, setLoading] = useState(false);//runs while awaiting a response from the BE 

    function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>): void {
        //updates the form fields state as user types in input
        setFormData({
            message: event.target.value
        })

        //if use submits form with field errors, when they start typing again the field with errors is reset to undefined.
        setError(null);
    }

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        //passes the form data to zod schema to validate the fields on FE
        const validationResult = chirpFormSchema.safeParse(formData);

        //if validation fails - extract the individual field errors and their error messages
        if (!validationResult.success) {
            const firstError = validationResult.error.issues[0].message;

            setError(firstError);
            return;
        }

        //if FE form field validation succeeds clear error. 
        setError(null);
        setLoading(true);

        try {
            //retrieve the CSRF cookie from Laravel
            await getCsrfCookie();

            //make a http POST request to the /chirps endpoint
            const response = await apiRequest('/chirps', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json', //tells Laravel BE the body of the request is json
                },
                body: JSON.stringify(validationResult.data) //converts js to json
            });

            //if the request received a response but the res indicated the request  was refused by laravel specifically for status 401 which indicates that the laravel session for the current authenticated user has timed out
            if(response.status === 401) {
                //updates the user context to remove the authenticated user who has been timed out. 
                await refreshUser();

                //informs the user that their session has expired.
                setError('Your session has expired. Please log in again.');
                return;
            }

            //if the request received a response but the res indicated the request was refused by laravel 
            if(!response.ok) {
                throw new Error('Unable to create chirp.');
            }

            //redirect to homepage upon successfull response
            router.push('/');
        } catch (error) {
            //NETWORK ERRORS: handles errors that cause execution inside the try block to throw an exception
            //main reason this runs is if the FE does not receive a response at all e.g BE not running
            //it also runs when a network connection fails, json parsing fails
            console.log('Chirp submission failed: ', error); //the real general error received from laravel is logged for the dev
            setError('Unable to create your chirp. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        }
    }

    return (
        <section className="mod-space-md">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                    <div className="col-span-4 sm:col-span-12">
                        <h1 className="h1">Create a Chirp</h1>
                        <form onSubmit={handleSubmit} noValidate>
                            <div>
                                <label htmlFor="message">Message:</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    maxLength={255}
                                    required
                                    aria-invalid={Boolean(error)}
                                    aria-describedby={error ? 'message-error' : undefined}
                                />
                                {error && (
                                    <p id="message-error" className='body' role="alert">{error}</p>
                                )}
                            </div>
                            <button className="btn mt-5" type="submit" disabled={loading}>
                                {loading ? 'Posting...' : 'Post'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}