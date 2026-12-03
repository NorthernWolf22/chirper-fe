"use client";

import { SubmitEvent, ChangeEvent, JSX, useState } from "react";
import { chirpFormSchema, type ChirpFormData } from "@/lib/validation";
import type { Chirp } from "@/types/chirp";
import { apiRequest, getCsrfCookie } from "@/lib/api";
import { useRouter } from "next/navigation";

type EditChirpFormProps = {
    chirp: Chirp;
};

export default function EditChirpForm({
    chirp
}: EditChirpFormProps): JSX.Element {
    const router = useRouter();
    const [formData, setFormData] = useState<ChirpFormData>({
        message: chirp.message //Displays the existing chirp value so users can see the chirp text they are editing 
    });
    const [error, setError] = useState<string | null>(null); //stores FE zod errors
    const [loading, setLoading] = useState<boolean>(false);

    function handleChange(event: ChangeEvent<HTMLTextAreaElement>): void {
        setFormData({
            ...formData,
            message: event.target.value
        });

        setError(null);
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        const validationResult = chirpFormSchema.safeParse(formData);

        //if the form data does not successfully pass the zod validation
        if (!validationResult.success) {
            const firstError = validationResult.error.issues[0].message;

            setError(firstError);
            return;
        }

        setError(null);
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

            //if a response is received but the update failed on the BE throw an error.
            if (!response.ok) {
                throw new Error('Unable to update the chirp.');
            }

            router.push(`/chirps/${chirp.id}`); //if update is successfull return the user to the original message
        } catch (error) {
            //if a network error occurs e.g. BE not running 
            console.log('Failed to update the chirp: ', error); //the real general error received from laravel is logged for the dev
            setError('Unable to update your chirp. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        }
    }

    return (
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
                {loading ? 'Updating...' : 'Update'}
            </button>
        </form>
    );
}