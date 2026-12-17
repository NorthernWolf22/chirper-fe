"use client"

import { apiRequest, getCsrfCookie } from "@/lib/api";
import { chirpFormSchema, type ChirpFormData } from "@/lib/validation";
import { ChangeEvent, JSX, SubmitEvent, useEffect, useRef, useState } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/context/AuthContext";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { LaravelValidationResponse } from "@/types/validation";
import FadeInAnimation from "@/components/FadeInAnimation";

export default function CreateChirpPage(): JSX.Element {
    const { refreshUser } = useAuth();
    const router = useRouter();
    const msgInputRef = useRef<HTMLTextAreaElement>(null);
    const submitButtonRef = useRef<HTMLButtonElement>(null);
    const [formData, setFormData] = useState<ChirpFormData>({
        message: ""
    });

    const [error, setError] = useState<string | null>(null); //BE laravel error messages for specific form fields (e.g. fails message validation set on the BE.
    const [formError, setFormError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);//runs while awaiting a response from the BE 

    //this ensures that if there is a formError e.g. 401 or a general BE error the keyboard tab focus is returned to the submit button post failed submission 
    useEffect(() => {
        if (!loading && formError) {
            submitButtonRef.current?.focus();
        }
    }, [loading, formError]);

    function handleChange(event: ChangeEvent<HTMLTextAreaElement>): void {
        //updates the form fields state as user types in input
        setFormData({
            message: event.target.value
        })

        //if use submits form with field errors, when they start typing again the field with errors is reset to undefined.
        setError(null);
        setFormError(null);
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        //passes the form data to zod schema to validate the fields on FE
        const validationResult = chirpFormSchema.safeParse(formData);

        //if validation fails - extract the individual field errors and their error messages
        if (!validationResult.success) {
            const firstError = validationResult.error.issues[0].message;

            setError(firstError);

            //if the message field has a FE error, retrieve its ref and move focus to it
            if (firstError) {
                msgInputRef.current?.focus();
            }

            return;
        }

        //if FE form field validation succeeds clear error. 
        setError(null);
        //if BE field validation succeeds clear error.
        setFormError(null);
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

            //FIELD-SPECIFIC ERRORS: runs if the FE receives a response from the http request but status code indicates it was unsuccessful
            //422 = laravel uses this for any BE validation failures
            if (response.status === 422) {
                //defines the shape of the BE errors
                const errorData: LaravelValidationResponse = await response.json(); //parses json response in to js

                const fieldError = errorData.errors.message?.[0] ?? "Please check your message and try again.";

                setError(fieldError);

                //if the message field has a FE error, retrieve its ref and move focus to it
                if (fieldError) {
                    msgInputRef.current?.focus();
                }

                return;
            }

            //if the request received a response but the res indicated the request was refused by laravel specifically for status 401 which indicates that the laravel session for the current authenticated user has timed out
            if (response.status === 401) {
                //updates the user context to remove the authenticated user who has been timed out. 
                await refreshUser();

                //informs the user that their session has expired.
                setFormError('Your session has expired. Please log in again.');

                return;
            }

            //if the request received a response but the res indicated the request was refused by laravel 
            if (!response.ok) {
                setFormError('Unable to create your chirp. Please try again.');
                return;
            }

            //redirect to homepage upon successfull response
            router.push('/');
        } catch (error) {
            //NETWORK ERRORS: handles errors that cause execution inside the try block to throw an exception
            //main reason this runs is if the FE does not receive a response at all e.g BE not running
            //it also runs when a network connection fails, json parsing fails
            console.log('Chirp submission failed: ', error); //the real general error received from laravel is logged for the dev
            setFormError('Unable to complete your request. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        }
    }

    return (
        <FadeInAnimation>
            <section className="mod-space-md">
                <div className="cont">
                    <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
                        <div className="col-span-4 sm:col-span-7">
                            <h1 className="h2 mb-5">Create a Chirp</h1>

                            <form onSubmit={handleSubmit} noValidate>
                                <div className="my-5">
                                    <label htmlFor="message">* Message:</label>
                                    <textarea
                                        ref={msgInputRef}
                                        id="message"
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        maxLength={255}
                                        required
                                        aria-invalid={Boolean(error)}
                                        aria-describedby={error ? 'message-error' : undefined}
                                        placeholder="e.g. My first Chirp..."
                                        className={error || formError ? 'input--error' : ''}
                                    />
                                    {error && (
                                        <p
                                            id="message-error"
                                            className='validation-msg validation-msg--error'
                                        >
                                            <FontAwesomeIcon
                                                icon={faCircleExclamation}
                                                className="mr-2"
                                            />
                                            <span>{error}</span>
                                        </p>
                                    )}
                                </div>

                                {formError && (
                                    <p role="alert" className="validation-msg validation-msg--error">
                                        <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{formError}</span>
                                    </p>
                                )}

                                <button
                                    ref={submitButtonRef}
                                    className="mt-5"
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? 'Posting' : 'Post'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </FadeInAnimation>
    );
}