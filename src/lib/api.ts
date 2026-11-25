//This centralises communication with Laravel backend by creating a reusable API configuration.

//retrieve the environment variable
const API_URL = process.env.NEXT_PUBLIC_API_URL;

//check the variable exists
if(!API_URL) {
    throw new Error('NEXT_PUBLIC_API_URL is not defined');
}

//ensure other files can import and use this. 
export { API_URL };


//REQUEST THE CSRF COOKIE FROM LARAVEL
//return type explicitly defined as a promise (because it is async) but also void because it doesn't return any data, it only obtains the cookies
export async function getCsrfCookie(): Promise<void> {
    //include - required because the front and back run on different origins (3000/8000) & it tells the browser to:
    //accept cookies in the browsers cookie storage and send the relevant cookies with subsequent requests to Laravel 
    const response = await fetch(`${API_URL}/sanctum/csrf-cookie`, {
        method: 'GET',
        credentials: 'include'
    });

    if(!response.ok) {
        throw new Error('Unable to retrieve the CSRF cookie.');
    }
}


//RETRIEVE XSRF-TOKEN FROM THE BROWSER
//helper function
export function getXsrfToken(): string | null {
    //document.cookie is a browser API (you can only call this from a client component)
    //it allows JS to read cookies stored in the browser that are HttpOnly (XSRF is, the session isn't)

    //document.cookie - returns the cookies accessible to JS as a single string like this:
    //XSRF-TOKEN=abc123%3D; another_cookie=value
    //split this value and retain the XSRF cookie part
    const xsrfCookie = document.cookie
        .split('; ')
        .find((cookie: string) => cookie.startsWith('XSRF-TOKEN='));

    if(!xsrfCookie) {
        return null;
    }

    const encodedToken = xsrfCookie.substring('XSRF-TOKEN='.length);

    //like with postman tests the XSRF-TOKEN needs to be decoded (e.g. the three characters at the end %3D must be replaced with =)
    return decodeURIComponent(encodedToken);
}


//REUSABLE API REQUEST 
//endpoint - the laravel endpoint e.g. /chirp or /login
//RequestInit - a built-in typescript type provided by the fetch API.
//= {} - means the options parameter is optional
//options: RequestInit = {} - toegether, it permits you to pass in fetch options like http methods, headers, body, credentials or cache
export async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
): Promise<Response> { //the promise explicitly returns a response object  
    //if a method was supplied within the options object, retrieve it, make the string uppercase. 
    //if no method was supplied use GET as the method.
    const method = options.method?.toUpperCase() ?? 'GET';

    //creates a standardised headers object
    const headers = new Headers(options.headers);

    //adds or updates a header 
    headers.set('Accept', 'application/json');
    

    //if the method supplied was POST, PUT, DELETE
    //a head request is like get request expect it only requests the head and not the body too
    if(method !== 'GET' && method !== 'HEAD') {
        //retrieve the xsrf token via the helper function
        const xsrfToken = getXsrfToken();

        //if a token is retrieved add it to the existing headers
        if(xsrfToken) {
            //take the existing headers object, update it with the crsf token property name and value. 
            headers.set('X-XSRF-TOKEN', xsrfToken);
        }
    }

    const response = await fetch(`${API_URL}/api${endpoint}`, {
        ...options,
        method,
        credentials: 'include', //ensures cookies are included in cross-origin requests
        headers
    });

    return response;
}