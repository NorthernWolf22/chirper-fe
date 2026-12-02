import type { Chirp, ChirpResponse, ChirpsResponse } from "@/types/chirp"; //imported with type because they are only used for type checking
import { API_URL } from "./api"; //provides laravel BE url 

//RETRIEVE MANY CHIRPS
//returns a promise resolving to an array of chirps
export async function getChirps(): Promise<Chirp[]> {
    //a http request made with the native fetch api instead of using the existing helper apiRequest function because this does not require sanctum csrf cookies.
    const response = await fetch(`${API_URL}/api/chirps`, {
        cache: 'no-store'//cache: no store - tells Next.js not to reuse a cached response, so the feed requests fresh data each time.
    })

    //if you receive a response but it indicates that the request was unsuccessfull on the BE this throws an error which can be shown on the FE
    if(!response.ok) {
        throw new Error('Failed to retrieve the chirps.');
    }

    //takes the http request response and parses it from json in to js
    const chirpsResponse: ChirpsResponse = await response.json();
    
    return chirpsResponse.data; //the BE wraps the chirps in a data property
}



//RETRIEVE A SINGLE CHIRP
//chirpId - is the route's dynamic parameter.  
//returns a promise resolving to a single chirp or nothing
export async function getChirp(chirpId: string): Promise<Chirp | null> {
    //a http request made with the native fetch api instead of using the existing helper apiRequest function because this does not require sanctum csrf cookies.
    const response = await fetch(`${API_URL}/api/chirps/${chirpId}`, {
        cache: 'no-store' //cache: no store - tells Next.js not to reuse a cached response, so the feed requests fresh data each time.
    })

    //if the response status is 404 then the page requested does not exist -> show the not-found.tsx
    if(response.status === 404) {
        return null;
    }
    
    //any other unsuccessful status code response received then throws an error which can be shown on the error.tsx
    if(!response.ok) {
        throw new Error('Failed to retrieve the chirp.');
    }

    //takes the http request response and parses it from json in to js
    const chirpResponse: ChirpResponse = await response.json();

    return chirpResponse.data;//the BE wraps the chirps in a data propertys
} 
