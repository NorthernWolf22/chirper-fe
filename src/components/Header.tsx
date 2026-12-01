"use client";

import Image from "next/image";
import chirperLogo from "@/../public/chirper-logo.svg";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export function Header() {
    const { user, loading, logout } = useAuth();

    return (
        <header className="mod-space-sm relative border border-amber-600">
            <div className="cont">
                <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6">
                    {
                        loading ? (
                            <div className="col-span-4 sm:col-span-12">
                                <p>loading...</p>
                            </div>
                        ) : (
                            <>
                                <div className="col-span-4 sm:col-span-2">
                                    <Link href="/">
                                        <Image
                                            src={chirperLogo}
                                            width={176}
                                            height={42}
                                            className="w-full auto"
                                            alt="Geometric green Chirper logo"
                                        />
                                    </Link>
                                </div>

                                <nav className="col-span-4 sm:col-span-10 border">
                                    {
                                        !user && 
                                        <>
                                            <Link href="/register" className="a--btn inline-block mr-5 float-right">
                                                Register
                                            </Link>
                                            <Link href="/login" className="a--btn inline-block float-right">
                                                Login
                                            </Link>
                                        </>
                                    }
                                    {
                                        user &&
                                        <>
                                            <button className="btn inline-block float-right" onClick={logout}>
                                                Logout
                                            </button>
                                            <Link href="/chirps/create" className="a--btn inline-block mr-5 float-right">
                                                Create Chirp
                                            </Link>
                                            <div className="inline-block float-right mr-5">Welcome {user.name}</div>
                                        </>
                                    }
                                </nav>
                            </>
                        )
                    }

                </div>
            </div>
        </header>
    );
}