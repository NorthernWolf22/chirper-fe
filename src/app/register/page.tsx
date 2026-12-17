'use client';

import { apiRequest, getCsrfCookie } from '@/lib/api';
import { ChangeEvent, JSX, SubmitEvent, useEffect, useRef, useState } from 'react';
import { registerFormSchema, type RegisterFormData } from '@/lib/validation';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import FadeInAnimation from "@/components/FadeInAnimation";

/*
DEFINING THE TYPE OF THE REGISTER FORM'S DATA STATE
Type RegisterFormData = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}


DEFINING THE TYPE OF THE FORM'S ERROR STATE
When the RegisterFormErrors type is defined it looks like this: 
type RegisterFormErrors = Partial<Record<keyof RegisterFormData, string[]>>;

So why do we have the additional parts added around RegisterFormData when creating the type for RegisterFormErrors?

This is needed because the original RegisterFormData type defined in the schema was created as an intersection type alias where all of the RegisterFormData properties were required but for the error state we need them to be optional. The additional code surrounding RegisterFormData is what makes the properties of the RegisterFormData optional, the end result looks like this:
---INTERSECTION TYPE ALIAS---
type RegisterFormData = {
  name?: string[];
  email?: string[];
  password?: string[];
  password_confirmation?: string[];
}

Steps to make the RegisterFormData properties optional:

---STEP 1---
KEYOF operator extracts the property names of an alias, producing a union of string literal types:
  e.g. RegisterFormData type would be "name" | "email" | "password" | "password_confirmation"

---STEP 2---
RECORD is a built-in TS utility type with this syntax:
    type Record<K, V> = {
    [P in K]: V;
    }

it creates an obj of key value pairs so RegisterFormData alias would be [firstName/Property in Key]: string/value. 
Now it looks like this:
{
  name: string[];
  email: string[]; //e.g. name: ['This email has already been taken.']
  password: string[];
  password_confirmation: string[];
}

---STEP 3---
PARTIAL another built in utility type with this syntax:
type Partial<T> = {
    [P in keyof T]?: T[P];
}

adding partial is equivalent to adding ? to each property name, making the property optional. 
Now it looks like this:
{
  name?: string[];
  email?: string[]; //e.g. name: ['This email has already been taken.']
  password?: string[];
  password_confirmation?: string[];
}




DEFINING THE TYPE OF THE LARAVEL RESPONSE
Depending on the request, the laravel response object may have a message e.g. 'Form submitted successfully' or if it fails the BE validation it will have an errors object. Therefore the type for the laravel response looks like this:

message: string;
{
  name?: string[];
  email?: string[]; //e.g. name: ['This email has already been taken.']
  password?: string[];
  password_confirmation?: string[];
}

*/






//frontend form field errors
type RegisterFormErrors = Partial<Record<keyof RegisterFormData, string>>;

//backend laravel errors upon submitting
type LaravelValidationErrors = Partial<Record<keyof RegisterFormData, string[]>>;

type LaravelValidationResponse = {
    message: string;
    errors: LaravelValidationErrors;
};

export default function RegisterPage(): JSX.Element {
    const router = useRouter();
    const { refreshUser } = useAuth(); //This gives the registration page access to the refreshUser function provided by your AuthProvider.
    const nameInputRef = useRef<HTMLInputElement>(null);
    const emailInputRef = useRef<HTMLInputElement>(null);
    const passwordInputRef = useRef<HTMLInputElement>(null);
    const passwordConfirmInputRef = useRef<HTMLInputElement>(null);
    const submitButtonRef = useRef<HTMLButtonElement>(null);
    const [formData, setFormData] = useState<RegisterFormData>({
        name: '',
        email: '',
        password: '',
        password_confirmation: ''
    })
    const [errors, setErrors] = useState<RegisterFormErrors>({}); //BE laravel 422, for BE error messages for specific form fields (e.g. user registers with already registered email).
    const [formError, setFormError] = useState<string | null>(null); //stores a general error message from the laravel BE (e.g. like unexpected server errors 500, (excludes 422 validation errors))
    const [loading, setLoading] = useState(false);

    //this ensures that if there is a formError e.g. general BE error the keyboard tab focus is returned to the submit button post failed submission 
    useEffect(() => {
        if (!loading && formError) {
            submitButtonRef.current?.focus();
        }
    }, [loading, formError]);

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target;

        //replace previous form data collected from form fields
        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: value
        }));

        //clear previous frontend form field errors
        setErrors((prevFormErrors) => ({
            ...prevFormErrors,
            [name]: undefined
        }));

        //clear previous general form field errors
        setFormError(null);
    }

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): Promise<void> {
        event.preventDefault();
        setFormError(null); //clears any previous general error. 

        const validationResult = registerFormSchema.safeParse(formData);

        if (!validationResult.success) {
            const fieldErrors: RegisterFormErrors = {};

            validationResult.error.issues.forEach((issue) => {
                const field = issue.path[0];

                if (typeof field === 'string') {
                    fieldErrors[field as keyof RegisterFormData] = issue.message;
                }
            });

            setErrors(fieldErrors);

            //if name field has errored, retrieve its refs and move focus to it
            if (fieldErrors.name) {
                nameInputRef.current?.focus();
            } else if (fieldErrors.email) {
                emailInputRef.current?.focus();
            } else if (fieldErrors.password) {
                passwordInputRef.current?.focus();
            } else if (fieldErrors.password_confirmation) {
                passwordConfirmInputRef.current?.focus();
            }

            return;
        }

        setErrors({});
        setLoading(true);

        try {
            //retrieve the CSRF cookie from Laravel
            await getCsrfCookie();

            //make a http post request to the register endpoint.  
            const response = await apiRequest('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json', //tells Laravel BE the body of the request is json
                },
                body: JSON.stringify(validationResult.data),//converts js to json
            });

            //FIELD-SPECIFIC ERRORS: runs if the FE receives a response from the http request but status code indicates it was unsuccessful
            //422 = laravel uses this for any BE validation failures
            if (response.status === 422) {
                //defines the shape of the BE errors
                const errorData: LaravelValidationResponse = await response.json(); //parses json response in to js

                //defines the shape of the FE errors
                const fieldErrors: RegisterFormErrors = {};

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
                        fieldErrors[field as keyof RegisterFormData] = messages[0];
                    }
                });

                setErrors(fieldErrors);

                //if name field has errored, retrieve its refs and move focus to it
                if (fieldErrors.name) {
                    nameInputRef.current?.focus();
                } else if (fieldErrors.email) {
                    emailInputRef.current?.focus();
                } else if (fieldErrors.password) {
                    passwordInputRef.current?.focus();
                } else if (fieldErrors.password_confirmation) {
                    passwordConfirmInputRef.current?.focus();
                }

                return;
            }

            //GENERAL ERRORS: runs if the browser successfully received a HTTP response but its status code indicated an unsuccessful request.
            //e.g. 400 bad request, 401 unauthorised, 403 forbidden, 404 not found, 500 internal server error  (except 422)
            if (!response.ok) {
                setFormError('Unable to register. Please try again');
                return;
            }

            //REGISTRATION SUCCESS - redirect to home
            //The registration process authenticates the user on the Laravel backend and establishes their Sanctum session.
            //refreshUser - calling this sends a request to the /api/user endpoint, retrieves the newly registered user's details, updates react's authentication context from null to the authenticated User model.
            //await is used to update the state before redirecting
            await refreshUser();
            router.push('/');

        } catch (error) {
            //NETWORK ERRORS: handles errors that cause execution inside the try block to throw an exception
            //main reason this runs is if the FE does not receive a response at all e.g BE not running
            //it also runs when a network connection fails, json parsing fails
            console.error('Registration request failed:', error); //the real error general error received from laravel is logged for the dev
            setFormError('Unable to connect to the server. Please try again.'); //a general 'this didn't work' message is shown to the user
        } finally {
            //loading resets to false after the try catch blocks have finished regardless of whether registration succeeds.
            setLoading(false);
        }
    }

    return (
        <FadeInAnimation>
            <section className='mod-space-md'>
                <div className='cont'>
                    <div className='grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10'>
                        <div className="col-span-4 sm:col-span-7">
                            <h1 className='h2 mb-15'>Register</h1>

                            <form onSubmit={handleSubmit} noValidate>

                                <div className='my-5'>
                                    <label
                                        htmlFor="name"
                                    >* Name</label>
                                    <input
                                        ref={nameInputRef}
                                        id="name"
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        autoComplete="name"
                                        placeholder="e.g. Jane Doe"
                                        aria-invalid={Boolean(errors.name)}
                                        aria-describedby={errors.name ? 'name-error' : undefined}
                                        className={errors.name || formError ? 'input--error' : ''}
                                    />
                                    {
                                        errors.name && (
                                            <p className="validation-msg validation-msg--error" id="name-error">
                                                <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{errors.name}</span>
                                            </p>
                                        )
                                    }
                                </div>

                                <div className='my-5'>
                                    <label htmlFor="email">* Email</label>
                                    <input
                                        ref={emailInputRef}
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        autoComplete="email"
                                        placeholder="e.g. janeDoe@gmail.com"
                                        aria-invalid={Boolean(errors.email)}
                                        aria-describedby={errors.email ? 'email-error' : undefined}
                                        className={errors.email || formError ? 'input--error' : ''}
                                    />
                                    {
                                        errors.email && (
                                            <p className="validation-msg validation-msg--error" id="email-error">
                                                <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{errors.email}</span>
                                            </p>
                                        )
                                    }
                                </div>

                                <div className='my-5'>
                                    <label htmlFor="password">* Password</label>
                                    <input
                                        ref={passwordInputRef}
                                        id="password"
                                        name="password"
                                        type="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        autoComplete="new-password"
                                        placeholder="*********"
                                        aria-invalid={Boolean(errors.password)}
                                        aria-describedby={errors.password ? 'password-error' : undefined}
                                        className={errors.password || formError ? 'input--error' : ''}
                                    />
                                    {
                                        errors.password && (
                                            <p className="validation-msg validation-msg--error" id="password-error">
                                                <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{errors.password}</span>
                                            </p>
                                        )
                                    }
                                </div>

                                <div className='my-5'>
                                    <label htmlFor="password_confirmation">* Confirm password</label>
                                    <input
                                        ref={passwordConfirmInputRef}
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        value={formData.password_confirmation}
                                        onChange={handleChange}
                                        required
                                        autoComplete="new-password"
                                        placeholder="*********"
                                        aria-invalid={Boolean(errors.password_confirmation)}
                                        aria-describedby={errors.password_confirmation ? 'password_confirmation-error' : undefined}
                                        className={errors.password_confirmation || formError ? 'input--error' : ''}
                                    />
                                    {
                                        errors.password_confirmation && (
                                            <p className="validation-msg validation-msg--error" id="password_confirmation-error">
                                                <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{errors.password_confirmation}</span>
                                            </p>
                                        )
                                    }
                                </div>

                                {
                                    formError && (
                                        <p role="alert" className="validation-msg validation-msg--error">
                                            <FontAwesomeIcon icon={faCircleExclamation} className="mr-2" /><span>{formError}</span>
                                        </p>
                                    )
                                }

                                <button ref={submitButtonRef} type="submit" className='mt-5' disabled={loading}>
                                    {loading ? 'Submitting' : 'Submit'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

            </section>
        </FadeInAnimation>
    );
}