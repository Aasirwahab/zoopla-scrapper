'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Info, Mail, Building2, Menu, X, Heart, User, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { data: session } = useSession();

    const isActive = (path: string) => pathname === path;

    // EstateScope expanded nav structure
    const navLinks = [
        { href: '/for-sale', label: 'For sale' },
        { href: '/to-rent', label: 'To rent' },
        { href: '/new-homes', label: 'New homes' },
        { href: '/house-prices', label: 'House prices' },
        { href: '/find-agents', label: 'Find agents' },
        { href: '/valuation', label: 'Valuation' },
    ];

    return (
        <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 md:px-6 h-[72px] flex items-center justify-between">

                {/* Left: Logo & Links */}
                <div className="flex items-center gap-6 xl:gap-8">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group shrink-0">
                        <div className="bg-zoopla-purple p-1.5 rounded">
                            <Building2 className="text-white h-6 w-6" />
                        </div>
                        <span className="text-2xl font-bold text-zoopla-purple tracking-tight">
                            EstateScope
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden lg:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className={`px-2 xl:px-3 py-2 text-sm font-semibold transition-colors border-b-2 border-transparent hover:text-zoopla-purple-light hover:border-zoopla-purple-light whitespace-nowrap ${link.href === pathname
                                    ? 'text-zoopla-purple border-zoopla-purple'
                                    : 'text-slate-600'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="hidden md:flex items-center gap-4 shrink-0">
                    <Link href="/saved" className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-zoopla-purple">
                        <Heart size={18} />
                        <span>Saved</span>
                    </Link>

                    {session ? (
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-semibold text-slate-700 hidden xl:inline">
                                {session.user?.name || 'User'}
                            </span>
                            <button
                                onClick={() => signOut()}
                                className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-red-600 border border-slate-300 rounded-md px-4 py-2 hover:bg-slate-50 transition-colors"
                            >
                                <LogOut size={18} />
                                <span className="hidden xl:inline">Sign out</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link href="/login" className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-zoopla-purple">
                                <User size={18} />
                                <span>Sign in</span>
                            </Link>
                            <Link href="/register" className="flex items-center gap-1 text-sm font-semibold text-white bg-zoopla-purple hover:bg-zoopla-purple-light border border-transparent rounded-md px-4 py-2 transition-colors shadow-sm">
                                <span>Sign up</span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="lg:hidden p-2 text-zoopla-purple"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Nav */}
            {isOpen && (
                <div className="lg:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2 shadow-lg absolute w-full left-0 max-h-[calc(100vh-72px)] overflow-y-auto">
                    {navLinks.map((link) => (
                        <Link
                            key={link.label}
                            href={link.href}
                            onClick={() => setIsOpen(false)}
                            className="block px-4 py-3 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            {link.label}
                        </Link>
                    ))}
                    <div className="border-t border-slate-100 my-2 pt-2">
                        <Link href="/saved" className="block px-4 py-3 font-semibold text-slate-700">Saved Properties</Link>
                        <div className="my-2 border-t border-slate-100"></div>
                        {session ? (
                            <>
                                <div className="px-4 py-2 text-sm font-bold text-slate-900">
                                    Signed in as {session.user?.name}
                                </div>
                                <button
                                    onClick={() => signOut()}
                                    className="block w-full text-left px-4 py-3 font-semibold text-red-600"
                                >
                                    Sign out</button>
                            </>
                        ) : (
                            <div className="space-y-2 px-4 pt-2">
                                <Link href="/login" className="block w-full py-2 font-semibold text-slate-700">Sign in</Link>
                                <Link href="/register" className="block w-full py-3 text-center font-bold text-white bg-zoopla-purple rounded-md">Sign up</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
