"use client";

import Image from "next/image";
import chirperLogo from "@/../public/chirper-logo.svg";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { JSX, useEffect, useRef, useState } from "react";
import { faBars, faX } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function Header(): JSX.Element {
    const { user, loading, logout } = useAuth();
    const wasNavOpen = useRef<boolean>(false);
    const [isNavOpen, setIsNavOpen] = useState<boolean>(false);
    const navRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const [logoutError, setLogoutError] = useState<string | null>(null);

    //ensures the keyboard focus is not pinned to the menu button unnecessarily when page loads/refreshes
    useEffect(() => {
        if (wasNavOpen.current && !isNavOpen) {
            menuButtonRef.current?.focus();
        }

        wasNavOpen.current = isNavOpen;
    }, [isNavOpen]);

    //prevent scrolling background when the mobile navigation panel is open
    useEffect(() => {
        const mainContent = document.getElementById("main-content");
        const header = document.querySelector("header");

        if (isNavOpen) {
            document.body.style.overflow = "hidden";
            header?.setAttribute("inert", "");
            mainContent?.setAttribute("inert", "");
        } else {
            document.body.style.overflow = "visible";
            header?.removeAttribute("inert");
            mainContent?.removeAttribute("inert");
        }
    }, [isNavOpen]);

    //Traps keyboard focus on the mobile navigation panel when open
    useEffect(() => {
        //if the mobile nav is closed exit the useEffect
        if (!isNavOpen) return;

        //navRef.current retrieves the mobile menu button
        const nav = navRef.current;

        //if the nav button is not available exit the useEffect 
        if (!nav) return;

        const getFocusableElements = (): HTMLElement[] => {
            return Array.from(
                nav.querySelectorAll<HTMLElement>(
                    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter((element) => element.getClientRects().length > 0);
        };

        // Move focus to the first focusable element
        const focusableElements = getFocusableElements();
        focusableElements[0]?.focus();

        // Handle keyboard navigation
        const handleKeyDown = (event: KeyboardEvent) => {
            //closes tab if esc key pressed
            if (event.key === "Escape") {
                event.preventDefault();
                setIsNavOpen(false);
                return;
            }

            if (event.key !== "Tab") return;

            const elements = getFocusableElements();

            if (elements.length === 0) {
                event.preventDefault();
                return;
            }

            const firstElement = elements[0];
            const lastElement = elements[elements.length - 1];

            // Shift + Tab: move from first to last element
            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            }

            // Tab: move from last to first element
            if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        };

        nav.addEventListener("keydown", handleKeyDown);

        //clean up
        return () => {
            nav.removeEventListener("keydown", handleKeyDown);
        };
    }, [isNavOpen]);

    //Moves focus back to the menu button when the mobile menu closes
    useEffect(() => {
        if (!isNavOpen) {
            //menuButtonRef.current retrieves the mobile menu button
            //? optional chaining prevents errors if the btn is unavailable
            //.focus() moves keyboard focus to that button
            menuButtonRef.current?.focus();
        }
    }, [isNavOpen]);

    //handles mobile menu open/close
    function handleNavClick(): void {
        //toggle between open / closed nav panel
        setIsNavOpen((prevIsNavOpen: boolean): boolean => !prevIsNavOpen);
    };

    //Ensures the menu closes whenever the user clicks a link within the menu
    const handleNavLinkClick = (): void => {
        setIsNavOpen(false);
    }

    //Handle user logging out of their account and ensure the menu closes whenever the user clicks a menu option.
    const handleLogoutClick = async (): Promise<void> => {
        setLogoutError(null);

        try {
            await logout();
            setIsNavOpen(false);
        } catch (error) {
            console.error("Logout failed", error);
            setLogoutError("Unable to log out. Please try again.");
        }
    }

    return (
        <>
            <header className="mod-space-xsm relative">
                <div className="cont">
                    <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6">
                        {
                            loading ? (
                                <div className="col-span-4 sm:col-span-12" role="status">
                                    <p className="body">loading...</p>
                                </div>
                            ) : (
                                <>
                                    {/* LOGO */}
                                    <div className="col-span-2 sm:col-span-3">
                                        <div className="flex h-full items-center">
                                            <Link href="/">
                                                <Image
                                                    src={chirperLogo}
                                                    width={176}
                                                    height={42}
                                                    className="w-full auto max-w-42"
                                                    alt="Geometric green Chirper logo"
                                                />
                                            </Link>
                                        </div>
                                    </div>

                                    {/* DESKTOP NAV */}
                                    <div className="hidden sm:col-span-9 sm:block">
                                        <div className="flex w-full items-center justify-end gap-6">
                                            {/* USER AVATAR */}
                                            {
                                                user &&
                                                <div className="bg-brand-500 p-3 rounded-full mr-5 relative w-10 h-10 flex justify-center items-center">
                                                    <div className="absolute">{user.name.split(" ").map(name => name[0]).join("")}</div>
                                                </div>
                                            }
                                            <nav aria-label="Primary navigation">
                                                {
                                                    !user ? (
                                                        <ul className="flex">
                                                            <li className="mr-3">
                                                                <Link href="/register" className="a--xlg" onClick={handleNavLinkClick}>
                                                                    Register
                                                                </Link>
                                                            </li>
                                                            <li>
                                                                <Link href="/login" className="a--xlg" onClick={handleNavLinkClick}>
                                                                    Login
                                                                </Link>
                                                            </li>
                                                        </ul>
                                                    ) : (
                                                        <ul className="flex">
                                                            <li className="mr-3">
                                                                <button className="text-left bg-transparent w-full block py-1.5 px-2.5 text-black text-xl font-medium tracking-wide no-underline hover:text-green-500" onClick={handleLogoutClick}>
                                                                    Logout
                                                                </button>
                                                                {
                                                                    logoutError &&
                                                                    <p className="body px-2.5" role="alert">
                                                                        {logoutError}
                                                                    </p>
                                                                }
                                                            </li>
                                                            <li>
                                                                <Link href="/chirps/create" className="w-full block py-1.5 px-2.5 text-black text-xl font-medium tracking-wide no-underline hover:text-green-500" onClick={handleNavLinkClick}>
                                                                    Create Chirp
                                                                </Link>
                                                            </li>
                                                        </ul>
                                                    )
                                                }
                                            </nav>
                                        </div>
                                    </div>


                                    {/* MOBILE MENU BUTTON */}
                                    <div className="col-span-2 sm:hidden">
                                        <div className="flex justify-end">
                                            {/* USER AVATAR */}
                                            {
                                                user &&
                                                <div className="bg-brand-500 p-3 rounded-full mr-5 relative w-10 h-10 flex justify-center items-center">
                                                    <span className="absolute">{user.name.split(" ").map(name => name[0]).join("")}</span>
                                                </div>
                                            }
                                            <button
                                                ref={menuButtonRef}
                                                type="button"
                                                aria-label={isNavOpen ? "Close mobile navigation menu" : "Open mobile navigation menu"}
                                                aria-expanded={isNavOpen}
                                                aria-controls="mobile-navigation"
                                                className="p-0.5 bg-transparent text-black hover:text-brand-500 sm:hidden"
                                                onClick={handleNavClick}
                                            >
                                                <FontAwesomeIcon
                                                    icon={faBars}
                                                    aria-hidden="true"
                                                    className="fa-2x"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )
                        }

                    </div>
                </div>
            </header>

            {/* MOBILE MENU PANEL */}
            {
                isNavOpen && (
                    <div className="fixed inset-0 z-50 bg-white/90">
                        <div className="cont">
                            <div className="grid grid-cols-4 gap-4 py-4 sm:grid-cols-12 sm:gap-6">

                                <div 
                                    ref={navRef}  
                                    role="dialog"
                                    aria-modal="true"
                                    aria-label="Mobile navigation menu"
                                    className="col-span-4" 
                                >
                                    {/* CLOSE BUTTON */}
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            aria-label="Close mobile navigation menu"
                                            className="relative w-15 h-15 p-1 flex justify-center items-center bg-brand-700 rounded-full text-white hover:bg-brand-500 focus-visible:ring-2 focus-visible:ring-grey-800 focus-visible:ring-offset-2 sm:hidden"
                                            onClick={handleNavClick}
                                        >
                                            <span className="absolute">
                                                <FontAwesomeIcon
                                                    icon={faX}
                                                    aria-hidden="true"
                                                    className="fa-2x"
                                                />
                                            </span>
                                        </button>
                                    </div>

                                    {/* LINKS */}
                                    <nav
                                        id="mobile-navigation"
                                        className="h-[calc(100vh-108px)] flex flex-col justify-center items-start gap-2 p-6"
                                    >
                                        {
                                            !user ? (
                                                <ul>
                                                    <li className="mb-3">
                                                        <Link href="/login" className="w-full block py-1.5 px-2.5 text-black text-2xl font-medium tracking-wide no-underline hover:text-green-500" onClick={handleNavLinkClick}>
                                                            Login
                                                        </Link>
                                                    </li>
                                                    <li>
                                                        <Link href="/register" className="w-full block py-1.5 px-2.5 text-black text-2xl font-medium tracking-wide no-underline hover:text-green-500" onClick={handleNavLinkClick}>
                                                            Register
                                                        </Link>
                                                    </li>
                                                </ul>
                                            ) : (
                                                <ul>
                                                    <li className="mb-3">
                                                        <button className="text-left w-full block py-1.5 px-2.5 text-black text-2xl bg-transparent font-medium tracking-wide no-underline hover:text-green-500" onClick={handleLogoutClick}>
                                                            Logout
                                                        </button>
                                                        {
                                                            logoutError &&
                                                            <p className="body px-2.5" role="alert">
                                                                {logoutError}
                                                            </p>
                                                        }
                                                    </li>
                                                    <li>
                                                        <Link href="/chirps/create" className="w-full block py-1.5 px-2.5 text-black text-2xl font-medium tracking-wide no-underline hover:text-green-500" onClick={handleNavLinkClick}>
                                                            Create Chirp
                                                        </Link>
                                                    </li>
                                                </ul>
                                            )
                                        }
                                    </nav>
                                </div>
                            </div>
                        </div>
                    </div>

                )
            }
        </>

    );
}