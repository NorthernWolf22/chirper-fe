"use client";

import { motion } from "motion/react";
import Image from "next/image";
import friends from "@/../public/friends.jpg";
import { JSX } from "react";

export default function MotionImage(): JSX.Element {
    return (
        <motion.div
            initial={{ opacity: 0 }} //elements initial state is invisible
            animate={{ opacity: 1 }} //elements end state is visible (animate means it triggers on page mount)
            transition={{
                duration: 2, //2 seconds
                delay: 0.3, //0.3 seconds
                ease: "easeInOut", //starts gradually, accelerates, then slows towards completion
            }}
            className="relative aspect-square overflow-hidden max-w-[608px] mx-auto"
        >
            <div className="relative aspect-square overflow-hidden max-w-[608px] mx-auto">
                <Image
                    src={friends}
                    alt="Group of friends launging outside in the sun"
                    fill
                    className="rounded-2xl object-cover object-center"
                />
            </div>
        </motion.div>
    );
}