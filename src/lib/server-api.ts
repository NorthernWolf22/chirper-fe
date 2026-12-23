import 'server-only'; //prevents this module from being imported into a Client Component.

import { cookies } from 'next/headers';
import { API_URL } from '@/lib/api';
import type { User, UserResponse } from '@/types/user';

//getAuthenticatedUser - determines if the user attempting to edit the chirp is authenticated or not, if authenticated they are eligible to edit it (dependant on an additional check to determine they're authorised to do so, made separately within the edit component).
export async function getAuthenticatedUser(): Promise<User | null> {
    const cookieStore = await cookies(); 

    //retrieves the available cookies, including the HttpOnly Laravel session cookie then transforms the shape of the data from an array of objects to a single string
    const cookieHeader: string = cookieStore
        .getAll() 
        .map(({ name, value }) => `${name}=${value}`)
        .join('; ');

    //uses JS native http fetch to make a request which forwards the cookies to Laravel so Sanctum can identify the authenticated user.
    const response = await fetch(`${API_URL}/api/user`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Cookie: cookieHeader,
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