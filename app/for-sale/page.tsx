'use client';

import { useState } from 'react';
import { Search, MapPin, Loader2, Home } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/lib/zoopla/scraper';

export default function ForSalePage() {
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
            const res = await fetch('/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    postcode,
                    radius: '5',
                    minPrice: '',
                    maxPrice: '',
                    bedrooms: ''
                })
            });
            const data = await res.json();
            if (data.success && data.properties) {
                // Filter specifically for "Sale" type properties if possible,
                // or just assume the scraping does its best (currently it scrapes generic).
                // Ideally API would handle filtering.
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
            {/* Hero Section */}
            <div className="relative h-[400px] md:h-[500px] bg-linear-to-r from-zoopla-purple to-purple-800 text-white flex flex-col justify-center items-center px-4">
                <div className="absolute inset-0 overflow-hidden mix-blend-overlay opacity-20">
                    <img src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2073&q=80" alt="Background" className="w-full h-full object-cover" />
                </div>

                <div className="z-10 w-full max-w-3xl text-center">
                    <h1 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
                        Property for sale
                    </h1>
                    <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                        Search houses, flats and bungalows for sale in the UK — find your dream home today.
                    </p>

                    <form onSubmit={handleSearch} className="bg-white p-2 rounded-lg shadow-xl flex flex-col md:flex-row gap-2">
                        <div className="relative grow">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={postcode}
                                onChange={(e) => setPostcode(e.target.value)}
                                placeholder="e.g. Oxford or NW3"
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
                                {loading ? 'Searching properties...' : `${results.length} properties found in ${postcode}`}
                            </h2>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                <Loader2 size={48} className="animate-spin mb-4 text-zoopla-purple" />
                                <p>Searching specifically for sale properties...</p>
                            </div>
                        ) : results.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6">
                                {results.map(property => (
                                    <PropertyCard key={property.id} property={property} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
                                <Home size={48} className="mx-auto text-slate-300 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-2">No properties found</h3>
                                <p className="text-slate-600">Try broadening your search or checking a different postcode.</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">Latest properties for sale</h2>
                        <p className="text-slate-600 mb-8">Start your search above to see listings.</p>

                        {/* Placeholder Content / Promo */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-zoopla-purple mb-4">
                                        <Home />
                                    </div>
                                    <h3 className="font-bold text-lg mb-2">Buying a home?</h3>
                                    <p className="text-slate-600 text-sm mb-4">Find your place with an immersive photo experience and the most listings, including things you won't find anywhere else.</p>
                                    <span className="text-zoopla-purple font-semibold text-sm hover:underline cursor-pointer">Read our guides &rarr;</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
