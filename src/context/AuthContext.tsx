"use client";

//React Context permits the sharing of state across multiple components without having to pass that state through every intermediate component using props. It avoids prop drilling

// For Chirper, it will be used to share:
// - The currently authenticated user.
// - Whether the authentication status is still loading.
// - Functions to refresh the user state and log out.

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback, //preserves a function reference between renders.
    type ReactNode,
} from 'react';

import type { User, UserResponse } from '@/types/user';
import { apiRequest } from '@/lib/api';

type AuthContextType = {
    user: User | null; //union type either, user is either a User type alias shape or there is no user and it is null 
    loading: boolean; //tracks the initial authentication check
    refreshUser: () => Promise<void>;
    //refresh user -will request the authenticated user from laravels api/user endpoint,
    //update the user state with the response from the api
    //allow other components like registration or login pages to request an authentication state update. 
    logout: () => Promise<void>;
};

//CONTEXT
//using React's createContext() function to create a context that components can use to access authentication state.
//It either contains a object matching the shape of the AuthContextType or undefined (its initial value)
const AuthContext = createContext<AuthContextType | undefined>(undefined);



//AUTHENTICATION PROVIDER COMPONENT
//The AuthProvider is responsible for managing the authentication state and making it available to the rest of the application.
type AuthProviderProps = {
    children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    //useCallback keeps the function reference stable between renders 
    const refreshUser = useCallback(async (): Promise<void> => {
        try {
            const response = await apiRequest('/user');

            if (!response.ok) {
                setUser(null);
                return;
            }

            const userResponse: UserResponse = await response.json();

            setUser(userResponse.data);
        } catch (error) {
            console.error('Unable to retrieve authenticated user:', error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    //useCallback keeps the function reference stable between renders
    const logout = useCallback(async (): Promise<void> => {
        try {
            //sends a POST http request to Laravel (this includes the CSRF token) 
            const response = await apiRequest('/logout', {
                method: 'POST'
            });

            //if the response from laravel is unsuccessful throw an error
            if(!response.ok) {
                throw new Error('Unable to log out.');
            }
            
            //if response from laravel is ok reset the user to null indicating there is no currently authenticaed user.
            setUser(null);
        } catch(error) {
            //catches network errors like BE laravel not running
            console.log('Logout failed.', error);
            throw error;
        }
    }, []);

    //runs after component mounts
    useEffect(() => {      
        refreshUser();
    }, [refreshUser]);

    //temporary check to see if once registered the currently authenticated model is stored in the context's user state
    useEffect(() => {
        console.log('user: ', user);
    }, [user]);

    return (
        //AuthContext.Provider makes the supplied values available to any diescendant component that consumes context
        <AuthContext.Provider value={{
            user,
            loading,
            refreshUser,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}


//CUSTOM HOOK - so components can easily access the authentication context.
export function useAuth(): AuthContextType {
    //Retrieves the current value supplied by the nearest AuthContext.Provider.
    const context = useContext(AuthContext);

    //If a component tries to use useAuth() without being inside an AuthProvider, it throws an error. This helps identify incorrect provider placement during development.
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    //returns the authentication state - user & loading
    return context;
}