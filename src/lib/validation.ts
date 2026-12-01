import { z } from 'zod';

export const registerFormSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required')
        .max(255, 'Name is too long'),

    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email address')
        .max(255, 'Email is too long'),

    password: z
        .string()
        .min(8, 'Password must be at least 8 characters'),

    password_confirmation: z.
        string()
        .min(1, 'Please confirm your password'),

})
//adds a custom validation rule
.refine(
    //data represents the object above, using dot notation to access the two password fields. If both evaluate as true (meaning they both have errors) then the passwords didn't match.
    (data) => data.password === data.password_confirmation,
    {
        message: 'Passwords do not match',
        path: ['password_confirmation'],//associates the mismatch error with the specific confirmation field.
    }
);

export type RegisterFormData = z.infer<typeof registerFormSchema>;






export const loginFormSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email address')
        .max(255, 'Email is too long'),

    password: z
        .string()
        .min(1, 'Password is required.')
})

export type LoginFormData = z.infer<typeof loginFormSchema>;









export const chirpFormSchema = z.object({
    message: z
        .string()
        .min(1, 'Message is required')
        .max(255, 'Message is too long'),
})

export type ChirpFormData = z.infer<typeof chirpFormSchema>;