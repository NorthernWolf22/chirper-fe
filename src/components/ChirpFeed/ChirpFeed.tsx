"use client";

import { Chirp } from "@/types/chirp";
import { motion } from "motion/react";
import { JSX, useEffect, useState } from "react";
import ChirpComp from "./Chirp";
import { feedVariants } from "../../animations/chirpVariants";

type ChirpFeedProps = {
    chirps: Chirp[];
};



export default function ChirpFeed({
    chirps
}: ChirpFeedProps): JSX.Element {
    const [isMobile, setIsMobile] = useState<boolean | null>(null);

    //determines if it is mobile or desktop 
    useEffect(() => {
        //matchMedia: detects whether the viewport matches your mobile breakpoint. The event listener also means the behaviour adjusts if someone resizes their browser.
        const mediaQuery = window.matchMedia("(max-width: 639px)");

        const handleMediaChange = () => {
            //MediaQueryList.matches: boolean. The matches read-only property of the MediaQueryList interface is a boolean value that returns true if the document currently matches the media query list, or false if not.
            setIsMobile(mediaQuery.matches);
        }

        handleMediaChange();

        mediaQuery.addEventListener("change", handleMediaChange);

        //cleanup
        return () => {
            mediaQuery.removeEventListener("change", handleMediaChange);
        }
    }, []);

    return (
        <motion.div
            variants={feedVariants}
            initial="hidden"
            animate={isMobile === false ? "visible" : undefined} //On desktop, the parent immediately transitions to its visible state after the viewport has been identified
            whileInView={isMobile === true ? "visible" :  undefined} //On mobile, the parent only transitions to its visible state when it enters the viewport.
            viewport={{once: true, amount: 0.1}}
        >
            {
                chirps.map((chirp: Chirp): JSX.Element => (
                    <ChirpComp 
                        chirp={chirp} 
                        key={chirp.id} 
                    />
                ))
            }
        </motion.div>
    );
}