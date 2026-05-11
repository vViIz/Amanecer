export interface User{
    uid: string;
    email: string | null;
    name?: {
        firstname: string;
        lastname: string;
    };
    phoneNumber?: string; 
}