'use client';

import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useState } from 'react';

export default function Contact() {
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        // In a real app, this would send data to an API
    };

    return (
        <div className="bg-slate-950 py-24 sm:py-32">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center mb-16">
                    <h2 className="text-base font-semibold leading-7 text-indigo-500 uppercase tracking-wide">Contact Us</h2>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Get in touch</h2>
                    <p className="mt-6 text-lg leading-8 text-slate-400">
                        Have questions about our data or need a custom enterprise solution? We'd love to hear from you.
                    </p>
                </div>

                <div className="mx-auto max-w-xl lg:max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-12">

                    {/* Contact Info */}
                    <div className="flex flex-col gap-8">
                        <div className="flex gap-4 p-6 bg-slate-900 rounded-xl border border-slate-800">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-500/10">
                                    <Mail className="h-6 w-6 text-indigo-400" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-1">Email</h3>
                                <p className="text-slate-400 text-sm mb-2">For general inquiries and support.</p>
                                <a href="mailto:support@estatescope.com" className="text-indigo-400 hover:text-indigo-300 font-medium">support@estatescope.com</a>
                            </div>
                        </div>

                        <div className="flex gap-4 p-6 bg-slate-900 rounded-xl border border-slate-800">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-500/10">
                                    <Phone className="h-6 w-6 text-indigo-400" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-1">Phone</h3>
                                <p className="text-slate-400 text-sm mb-2">Mon-Fri from 9am to 6pm GMT.</p>
                                <a href="tel:+442012345678" className="text-indigo-400 hover:text-indigo-300 font-medium">+44 (0) 20 1234 5678</a>
                            </div>
                        </div>

                        <div className="flex gap-4 p-6 bg-slate-900 rounded-xl border border-slate-800">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-500/10">
                                    <MapPin className="h-6 w-6 text-indigo-400" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-1">Office</h3>
                                <p className="text-slate-400 text-sm mb-2">Come visit our London HQ.</p>
                                <p className="text-slate-300">123 Innovation Way, Tech City<br />London, EC1V 9AB</p>
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
                        {submitted ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-12">
                                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                                    <Send className="text-green-500 h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Message Sent!</h3>
                                <p className="text-slate-400">Thanks for reaching out. We'll get back to you shortly.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium leading-6 text-white">Name</label>
                                    <div className="mt-2">
                                        <input
                                            type="text"
                                            name="name"
                                            id="name"
                                            required
                                            className="block w-full rounded-md border-0 bg-slate-950 py-2.5 px-3 text-white shadow-sm ring-1 ring-inset ring-slate-800 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium leading-6 text-white">Email</label>
                                    <div className="mt-2">
                                        <input
                                            type="email"
                                            name="email"
                                            id="email"
                                            required
                                            className="block w-full rounded-md border-0 bg-slate-950 py-2.5 px-3 text-white shadow-sm ring-1 ring-inset ring-slate-800 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="message" className="block text-sm font-medium leading-6 text-white">Message</label>
                                    <div className="mt-2">
                                        <textarea
                                            name="message"
                                            id="message"
                                            rows={4}
                                            required
                                            className="block w-full rounded-md border-0 bg-slate-950 py-2.5 px-3 text-white shadow-sm ring-1 ring-inset ring-slate-800 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6"
                                            placeholder="How can we help?"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-3 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors"
                                >
                                    Send Message
                                </button>
                            </form>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}
