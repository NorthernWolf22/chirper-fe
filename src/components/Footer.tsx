import Image from "next/image";
import Link from "next/link";
import chirperLogo from "@/../public/chirper-logo.svg";
import { JSX } from "react";

export default function Footer(): JSX.Element {
    return (
        <footer className="mod-space-xsm">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6">
                    <div className="col-span-4 sm:col-span-12">
                        <div className="flex flex-wrap justify-between items-center mb-5">
                            <Link
                                href="/"
                            >
                                <Image
                                    src={chirperLogo}
                                    width={176}
                                    height={42}
                                    className="w-full auto max-w-42"
                                    alt="Geometric green Chirper logo"
                                />
                            </Link>
                            <p>&copy; C E Knight</p>
                        </div>
                        <div className="col-span-4 sm:col-span-12">
                            <p className="block w-full text-sm text-gray-600">This platform thrives when people engage with one another respectfully. Before you chirp, remember that there's a real person on the other side of the screen. We welcome healthy discussion and differing viewpoints, but racism, sexism, discrimination, harassment, bullying and hateful or abusive content have no place here. Help us build a community where everyone can contribute with confidence and respect.</p>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}