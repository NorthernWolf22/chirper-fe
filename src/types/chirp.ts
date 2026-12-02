export type ChirpUser = {
    id: number;
    name: string;
};

export type Chirp = {
    id: number;
    message: string;
    created_at: string; //laravel serialises the timestamps into ISO-formatted strings in the JSON res 
    updated_at: string;
    user: ChirpUser;
};

export type ChirpsResponse = {
    data: Chirp[];
};

export type ChirpResponse = {
    data: Chirp;
};