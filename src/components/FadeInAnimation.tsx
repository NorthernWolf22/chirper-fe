"use client";

import { fadeVariants } from "@/animations/fadeInVariants";
import {motion} from "motion/react";
import { JSX, ReactNode } from "react";

type FadeInAnimationProps = {
    children: ReactNode;
};

export default function FadeInAnimation({
    children
}: FadeInAnimationProps): JSX.Element {
    return(
        <motion.div
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
        >
            {children}
        </motion.div>
    );
}