import 'server-only'; //prevents this module from being imported into a Client Component.

import { cookies } from 'next/headers';

import { API_URL } from '@/lib/api';
import type { User, UserResponse } from '@/types/user';

export async function getAuthenticatedUser(): Promise<User | null> {
    const cookieStore = await cookies(); //retrieves the cookies sent by the browser with the request to your Next.js application.

    const cookieHeader: string = cookieStore
        .getAll() //retrieves the available cookies, including the HttpOnly Laravel session cookie.
        .map(({ name, value }) => `${name}=${value}`)
        .join('; ');

    const response = await fetch(`${API_URL}/api/user`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Cookie: cookieHeader, //forwards cookies to Laravel so Sanctum can identify the authenticated user.
            Origin: 'http://localhost:3000'//required so laravel BE will recognise that the request is coming from a configured stateful FE. 
        },
        cache: 'no-store', //ensures the current authentication state is retrieved rather than a cached response.
    });

    //return null to indicate that nobody is authenticated 
    if (response.status === 401) {
        return null;
    }

    //if a response to the http request is receieved but a problem occured on the BE throw an error
    if (!response.ok) {
        throw new Error('Failed to retrieve authenticated user.');
    }

    const userResponse: UserResponse = await response.json(); //parse json to js 

    return userResponse.data; //laravel wraps the user model in a data wrapper
}