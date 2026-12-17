"use client";

import type { Chirp } from "@/types/chirp";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCrow } from '@fortawesome/free-solid-svg-icons';
import Link from "next/link";
import ChirpActions from "@/components/ChirpFeed/ChirpActions";
import { JSX } from "react";
import { motion } from "motion/react";
import { chirpVariants } from "../../animations/chirpVariants";


type ChirpCompProps = {
    chirp: Chirp;
};

export default function ChirpComp({ chirp }: ChirpCompProps): JSX.Element {
    return (
        <motion.article 
            variants={chirpVariants}
            className="relative my-8 rounded-md border border-gray-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
            <header>
                <p>
                    <Link 
                        href={`/chirps/${chirp.id}`} 
                        aria-label={`View chirp by ${chirp.user.name}`}
                        className="block text-gray-500 no-underline after:absolute after:inset-0 after:rounded-md after:content-[''] focus-visible:outline-none focus-visible:ring-0 focus-visible:after:ring-2 focus-visible:after:ring-black focus-visible:after:ring-offset-2 transition-none"
                    >
                        <FontAwesomeIcon 
                            icon={faCrow} 
                            className="mr-3 inline-block text-green-500" 
                            width={30} 
                            height={30} 
                        />
                        <span className="text-sm text-gray-500 mr-2.5">
                            Post by {chirp.user.name}
                        </span>
                        <span aria-hidden="true"> | </span>
                        <time 
                            className="text-sm text-gray-500 ml-2.5" 
                            dateTime={chirp.created_at}
                        >
                            {/* JS provides a built-in Intl.DateEtc api for formatting dates according to locale */}
                            {new Intl.DateTimeFormat('en-GB', {
                                dateStyle: 'medium'
                            }).format(new Date(chirp.created_at))}
                        </time>
                    </Link>
                </p>
            </header>

            <p className="mt-3">{chirp.message}</p>

            <ChirpActions chirp={chirp} />
        </motion.article>
    );
}