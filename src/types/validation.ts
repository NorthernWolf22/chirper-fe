export type LaravelValidationResponse = {
    message: string;
    errors: {
        message?: string[];
    }
};