//Shape of the User record in database
export type User = {
    id: string;
    name: string;
    email: string;
    created_at: string;
};

//api/User response shape
export type UserResponse = {
    data: User;
}