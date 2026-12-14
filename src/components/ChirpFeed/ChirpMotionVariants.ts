import { Variants } from "motion";

export const feedVariants: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.50, //each chirp's animation will start half a sec after the previous 
        },
    },
};



export const chirpVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 20,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 1.5,
            ease: "easeOut",
        },
    },
};