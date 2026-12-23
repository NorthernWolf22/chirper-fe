"use client";

import { useEffect, useRef, SubmitEvent, ChangeEvent, JSX, useState } from "react";
import { chirpFormSchema, type ChirpFormData } from "@/lib/validation";
import type { Chirp } from "@/types/chirp";
import { apiRequest, getCsrfCookie } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { LaravelValidationResponse } from "@/types/validation";

type EditChirpFormProps = {
    chirp: Chirp;
};

export default function EditChirpForm({
    chirp
}: EditChirpFormProps): JSX.Element {
    const { refreshUser } = useAuth();
    const router = useRouter();
    const msgInputRef = useRef<HTMLTextAreaElement>(null);
    const updateButtonRef = useRef<HTMLButtonElement>(null);
    const [formData, setFormData] = useState<ChirpFormData>({
        message: chirp.message //Displays the existing chirp value so users can see the chirp text they are editing 
    });
    const [error, setError] = useState<string | null>(null); //Stores FE form field errors and BE laravel 422 form field errors
    const [formError, setFormError] = useState<string | null>(null); //stores BE general error message or network errors from the laravel
    const [loading, setLoading] = useState<boolean>(false);

    //restores focus to the update button if update fails
    useEffect(() => {
        if(!loading && formError) {
            updateButtonRef.current?.focus();
        }
    }, [loading, formError]);

    function handleChange(event: ChangeEvent<HTMLTextAreaElement>): void {
        //updates the form fields state as user types in input
        setFormData({
            ...formData,
            message: event.target.value
        });

        //if user submits form with field errors, this resets the fields when they start to type again.
        setError(null);
        setFormError(null);
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        //pass form data to zod for validation 
        const validationResult = chirpFormSchema.safeParse(formData);

        //if the form data does not successfully pass the zod validation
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

            //make a http PUT request to the /chirps/{chirp} endpoint
            const response = await apiRequest(`/chirps/${chirp.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json', //tells Laravel BE the body of the request is json
                },
                body: JSON.stringify(validationResult.data) //converts js to json
            });

            //FIELD-SPECIFIC ERRORS: runs if the FE receives a response from the http request but status code indicates it was unsuccessful
            //422 = laravel uses this for any BE validation failures
            if (response.status === 422) {
                const errorData: LaravelValidationResponse = await response.json(); //parses json response in to js

                const fieldError = errorData.errors.message?.[0] ?? "Please check your message and try again.";

                setError(fieldError);

                //if the message field has a FE error, retrieve its ref and move focus to it
                if (fieldError) {
                    msgInputRef.current?.focus();
                }

                return;
            }

            //if the request received a response but the res indicated the request  was refused by laravel specifically for status 401 which indicates that the laravel session for the current authenticated user has timed out
            if (response.status === 401) {
                //updates the user context to remove the authenticated user who has been timed out. 
                await refreshUser();

                //informs the user that their session has expired.
                setFormError('Your session has expired. Please log in again.');
                return;
            }

            //if the request received a response but the res indicated that the request was refused by laravel specifically for status 403 (forbidden) which idicated that the user is authenticated but that they are not authorised to edit this chirp (it is not their chirp).
            if (response.status === 403) {
                //informs the user that they cannot edit someone elses chirp.
                setFormError('You are not authorised to edit this chirp.');

                return;
            }

            //if the request received a response but the res indicated the request was refused by laravel 
            if (!response.ok) {
                setFormError('Unable to update the chirp.');
                return;
            }

            router.push(`/chirps/${chirp.id}`); //if update is successful return the user to the original message
        } catch (error) {
            //if a network error occurs e.g. BE not running 
            console.log('Failed to update the chirp: ', error); //the real general error received from laravel is logged for the dev
            setFormError('Unable to update your chirp. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        }
    }

    return (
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
                    className={error || formError ? "input--error" : ""}
                />
                {error && (
                    <p
                        id="message-error"
                        className="validation-msg validation-msg--error"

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
                <p
                    role="alert"
                    className="validation-msg validation-msg--error"
                >
                    <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{formError}</span>
                </p>
            )}

            <button
                ref={updateButtonRef}
                className="mt-5"
                type="submit"
                disabled={loading}
            >
                {loading ? 'Updating' : 'Update'}
            </button>
        </form>
    );
}