'use client'

import { FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import NavLink from "./nav-link";
import { UserButton, useUser } from "@clerk/nextjs";
import PlanBadge from "./plan-badge";

export default function Header() {
    const { isSignedIn } = useUser();
    return (
        <nav className="container flex items-center justify-between py-4 lg:px-8 px-2 mx-auto">

            <div className="flex ">
                <NavLink className="flex items-center gap-1 lg:gap-2 shrink-0" href="/"
                >
                    <FileText className=" w-5 h-5 lg:w-8 lg:h-8 text-gray-900 hover:rotate-2 transform transition duration-200 ease-in-out" />
                    <span className="font-extrabold lg:text-xl text-gray-900">SumoDoc</span>
                </NavLink>
            </div>

            <div className="flex lg:justify-center items-center gap-4 lg:gap-12 lg:items-center">
                <NavLink href="/#pricing">Pricing</NavLink>
                {isSignedIn && (
                    <NavLink href="/dashboard"> Your Summaries</NavLink>
                )}
            </div>

            <div>
                {isSignedIn ? (
                    <div className="flex gap-2 items-center">
                        <NavLink href="/upload"> Upload a PDF </NavLink>
                        <PlanBadge />
                        <UserButton />
                    </div>
                ) : (
                    <NavLink href="/sign-in">Sign in</NavLink>
                )}
            </div>
        </nav>
    )
}