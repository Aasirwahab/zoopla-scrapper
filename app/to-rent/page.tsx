'use client';

import { useState } from 'react';
import { Search, MapPin, Loader2, Home, Building } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/lib/zoopla/scraper';

export default function ToRentPage() {
    const [postcode, setPostcode] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<Property[]>([]);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!postcode.trim()) return;

        setLoading(true);
        setSearched(true);
        setResults([]);

        try {
            // Note: In a real app we would pass type='rent' to the API
            const res = await fetch('/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    postcode,
                    radius: '5'
                })
            });
            const data = await res.json();
            if (data.success && data.properties) {
                setResults(data.properties);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section - Warm tone for Rent */}
            <div className="relative h-[400px] md:h-[500px] bg-slate-900 text-white flex flex-col justify-center items-center px-4">
                <div className="absolute inset-0 overflow-hidden opacity-40">
                    <img src="https://images.unsplash.com/photo-1554995207-c18c203602cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" alt="Rental Background" className="w-full h-full object-cover" />
                </div>

                <div className="z-10 w-full max-w-3xl text-center">
                    <h1 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
                        Properties to rent
                    </h1>
                    <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                        Search flats and houses to rent in the UK.
                    </p>

                    <form onSubmit={handleSearch} className="bg-white p-2 rounded-lg shadow-xl flex flex-col md:flex-row gap-2">
                        <div className="relative grow">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={postcode}
                                onChange={(e) => setPostcode(e.target.value)}
                                placeholder="e.g. Leeds, LS1"
                                className="w-full h-12 md:h-14 pl-12 pr-4 rounded-md text-slate-900 outline-none placeholder:text-slate-400 text-lg"
                            />
                        </div>
                        <button
                            type="submit"
                            className="bg-zoopla-purple hover:bg-zoopla-purple-light text-white font-bold h-12 md:h-14 px-8 rounded-md transition-colors text-lg flex items-center justify-center gap-2 md:w-auto w-full"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Search />}
                            Search
                        </button>
                    </form>
                </div>
            </div>

            {/* Results Section */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
                {searched ? (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-slate-900">
                                {loading ? 'Searching properties...' : `${results.length} rental properties found`}
                            </h2>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                <Loader2 size={48} className="animate-spin mb-4 text-zoopla-purple" />
                                <p>Finding rental listings...</p>
                            </div>
                        ) : results.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6">
                                {results.map(property => (
                                    <PropertyCard key={property.id} property={property} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
                                <Building size={48} className="mx-auto text-slate-300 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-2">No rentals found</h3>
                                <p className="text-slate-600">We couldn't find any rental properties in this area right now.</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <h2 className="text-2xl font-bold text-slate-900 mb-8">Renting with EstateScope</h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                                <h3 className="font-bold text-xl mb-2 text-zoopla-purple">Sign up for alerts</h3>
                                <p className="text-slate-600">Create an account and set up alerts to send you the latest properties as soon as they hit the market.</p>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                                <h3 className="font-bold text-xl mb-2 text-zoopla-purple">Instant application</h3>
                                <p className="text-slate-600">Apply for properties directly through our platform and track your application status.</p>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                                <h3 className="font-bold text-xl mb-2 text-zoopla-purple">Tenant guides</h3>
                                <p className="text-slate-600">Read our expert guides on renting, from understanding your tenancy agreement to getting your deposit back.</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
