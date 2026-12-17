//fade in animation - on load

import { Variants } from "motion";

export const fadeVariants: Variants = {
    hidden: {
        opacity: 0,
    },
    visible: {
        opacity: 1,
        transition: { //how to get from start to end result
            duration: 2, //secs
            delay: 0.3, //secs
            ease: "easeInOut", //starts gradually, accelerates, then slows towards completion
        },
    },
};
