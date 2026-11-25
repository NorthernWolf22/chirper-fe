'use client';

import { apiRequest, getCsrfCookie } from '@/lib/api';
import { useState } from 'react';

type RegisterFormData = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export default function RegisterPage(): React.JSX.Element {
    const [formData, setFormData] = useState<RegisterFormData>({
        name: '',
        email: '',
        password: '',
        password_confirmation: ''
    })

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;

        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: value
        }));
    }

    async function handleSubmit(
        event: React.SubmitEvent<HTMLFormElement>
    ): Promise<void> {
        event.preventDefault();

        try {
            //retrieve the CSRF cookie from Laravel
            await getCsrfCookie();

            //make a http post request to the register endpoint.  
            const response = await apiRequest('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json', //tells Laravel BE the body of the request is json
                },
                body: JSON.stringify(formData),//converts js to json
            });

            //if the response failed
            if (!response.ok) {
                const errorData = await response.json(); //converts response from json to js

                console.error('Registration failed:', errorData);
                return;
            }

            const userData = await response.json();

            console.log('Registration successful:', userData);
        } catch (error) {
            console.error('Registration request failed:', error);
        }
    }

    return (
        <section>
            <div className='cont'>
                <div className='grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10'>
                    <div className="col-span-4 sm:col-span-7">
                        <h1>Register</h1>

                        <form onSubmit={handleSubmit}>
                            <div>
                                <label
                                    htmlFor="name"
                                >* Name</label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Jane Doe"
                                />
                            </div>

                            <div>
                                <label htmlFor="email">* Email</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. janeDoe@gmail.com"
                                />
                            </div>

                            <div>
                                <label htmlFor="password">* Password</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="*********"
                                />
                            </div>

                            <div>
                                <label htmlFor="password_confirmation">* Confirm password</label>
                                <input
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    type="password"
                                    value={formData.password_confirmation}
                                    onChange={handleChange}
                                    required
                                    placeholder="*********"
                                />
                            </div>

                            <button type="submit" className='mt-5'>Register</button>
                        </form>
                    </div>
                </div>
            </div>

        </section>
    );
}