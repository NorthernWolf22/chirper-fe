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
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number; //first chirps page
        last_page: number; //last chirps page
        per_page: number; //number of chirps per page
        total: number; //total number of chirps
        from: number | null; //first record on this page
        to: number | null; //last record on this page
    };
};

//null types are important because, e.g. the first page has no previous page and the last page

export type ChirpResponse = {
    data: Chirp;
};