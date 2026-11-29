'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';
import { loginFormSchema, type LoginFormData } from '@/lib/validation';
import { apiRequest, getCsrfCookie } from '@/lib/api';

//frontend form field errors
type LoginFormErrors = Partial<Record<keyof LoginFormData, string>>;

type LaravelValidationResponse = {
    message: string;
    errors: Partial<Record<keyof LoginFormData, string[]>>;
};

export default function LoginPage() {
    const router = useRouter();
    const { refreshUser } = useAuth();

    const [formData, setFormData] = useState<LoginFormData>({
        email: '',
        password: '',
    });

    const [errors, setErrors] = useState<LoginFormErrors>({}); //BE laravel 422, for BE error messages for specific form fields (e.g. user registers with email that does not exist).
    const [formError, setFormError] = useState<string | null>(null); //stores a general error message from the laravel BE (e.g. like unexpected server errors 500, (excludes 422 validation errors))
    const [loading, setLoading] = useState<boolean>(false);

    function handleChange(event: React.ChangeEvent<HTMLInputElement>): void {
        const { name, value } = event.target;

        //updates the form fields state as user types in input
        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: value
        }));

        //if use submits form with field errors, when they start typing again the field with errors is reset to undefined. 
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: undefined
        }));
    };


    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setFormError(null); //clears any previous general errors

        //passes the form data to zod schema to validate the fields on FE
        const validationResult = loginFormSchema.safeParse(formData);

        //if validation fails - extract the individual field errors and their error messages
        if (!validationResult.success) {
            const fieldErrors: LoginFormErrors = {};

            validationResult.error.issues.forEach((issue) => {
                const field = issue.path[0];

                if (typeof field === 'string') {
                    fieldErrors[field as keyof LoginFormData] = issue.message;
                }
            });

            setErrors(fieldErrors);
            return;
        }

        //if FE form field validation succeeds clear errors. 
        setErrors({});
        setLoading(true);

        try {
            //retrieve the CSRF cookie from Laravel
            await getCsrfCookie();

            //make a http POST request to the login endpoint
            const response = await apiRequest('/login', {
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
                const errorData: LaravelValidationResponse = await response.json();//parses json response in to js

                //defines the shape of the FE errors
                const fieldErrors: LoginFormErrors = {};

                //iterate over each property of the laravel BE errorData object. 
                //Object.entries converts an object's enumerable properties into an array of key/value pairs so:
                //this: { email: ['The email has already been taken.']} 
                //becomes: { ['email', ['The email has already been taken.']] }

                //[field, messages] is called array destructuring
                //.forEach(([field, messages]) => iterates over those key/value pairs e.g. field/email  messages/'The email has already been taken.'
                //if the value (messages) exists or it contains atleast one message
                //fieldErrors[field as keyof RegisterFormData] = messages[0] is where it converts an array of strings in to a string.
                //e.g. fieldErrors.email = 'The email has already been taken.';
                Object.entries(errorData.errors).forEach(([field, messages]) => {
                    if (messages && messages.length > 0) {
                        fieldErrors[field as keyof LoginFormData] = messages[0];
                    }
                });

                setErrors(fieldErrors);
                return;
            }

            //401 = laravel uses this for unsuccessful BE login attempts e.g. email & pw combination wrong
            if(response.status === 401) {
                const errorData: { message: string } = await response.json(); //parses json response in to js

                setFormError(errorData.message);
                return;
            }

            //GENERAL ERRORS: runs if the browser successfully received a HTTP response but its status code indicated an unsuccessful request.
            //e.g. 400 bad request, 403 forbidden, 404 not found, 500 internal server error  (except 422 and 401)
            if (!response.ok) {
                setFormError('Unable to login. Please try again.');
                return;
            }

            //LOGIN SUCCESS - redirect to home
            //refreshUser - calling this sends a request to the /api/user endpoint, retrieves the newly registered user's details, updates react's authentication context from null to the authenticated User model.
            //await is used to update the state before redirecting
            await refreshUser();
            router.push('/');

        } catch (error) {
            //NETWORK ERRORS: handles errors that cause execution inside the try block to throw an exception
            //main reason this runs is if the FE does not receive a response at all e.g BE not running
            //it also runs when a network connection fails, json parsing fails
            console.log('Login request failed: ', error); //the real error general error received from laravel is logged for the dev
            setFormError('Unable to connect to the server. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        };

    };

    return (
        <section>
            <div className='cont'>
                <div className='grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10'>
                    <div className='col-span-4 sm:col-span-7'>
                        <h1 className='h1'>Log in</h1>

                        <form onSubmit={handleSubmit} noValidate>
                            <div>
                                <label htmlFor="email">Email</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                />
                                {errors.email && (
                                    <p id="email-error" className='body'>{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="password">Password</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                />
                                {errors.password && (
                                    <p id="password-error" className='body'>{errors.password}</p>
                                )}
                            </div>

                            {formError && (
                                <p role="alert" className='body'>{formError}</p>
                            )}

                            <button className="btn" type="submit" disabled={loading}>
                                {loading ? 'Submitting...' : 'Submit'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}