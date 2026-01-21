'use client';

import { useState } from 'react';
import { Search, MapPin, Loader2, Sparkles } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/lib/zoopla/scraper';

export default function NewHomesPage() {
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
                    radius: '10' // wider search for new homes usually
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
            {/* Hero Section */}
            <div className="relative h-[400px] bg-slate-900 text-white flex flex-col justify-center items-center px-4">
                <div className="absolute inset-0 overflow-hidden opacity-60">
                    <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" alt="New Homes" className="w-full h-full object-cover" />
                </div>

                <div className="z-10 w-full max-w-3xl text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-zoopla-purple rounded-full text-xs font-bold uppercase tracking-wide mb-6">
                        <Sparkles size={14} /> New Developments
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
                        Discover brand new homes
                    </h1>
                    <p className="text-lg text-white/90 mb-8 max-w-xl mx-auto">
                        Be the first to live in these stunning new build properties.
                    </p>

                    <form onSubmit={handleSearch} className="bg-white p-2 rounded-lg shadow-xl flex flex-col md:flex-row gap-2">
                        <div className="relative grow">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={postcode}
                                onChange={(e) => setPostcode(e.target.value)}
                                placeholder="e.g. Birmingham"
                                className="w-full h-12 md:h-14 pl-12 pr-4 rounded-md text-slate-900 outline-none placeholder:text-slate-400 text-lg"
                            />
                        </div>
                        <button
                            type="submit"
                            className="bg-zoopla-purple hover:bg-zoopla-purple-light text-white font-bold h-12 md:h-14 px-8 rounded-md transition-colors text-lg flex items-center justify-center gap-2 md:w-auto w-full"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : 'Find New Homes'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
                {searched ? (
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">
                            {loading ? 'Bringing you new homes...' : `${results.length} new homes found`}
                        </h2>
                        {loading ? (
                            <div className="flex justify-center py-12"><Loader2 className="animate-spin" /></div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6">
                                {results.map(p => <PropertyCard key={p.id} property={p} />)}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Static content about buying new */}
                        <div className="bg-white p-6 rounded-xl border border-slate-200">
                            <h3 className="font-bold text-lg mb-2">Why buy new?</h3>
                            <p className="text-slate-600 text-sm">Create the home you have always wanted. New builds offer a blank canvas for you to make your own.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200">
                            <h3 className="font-bold text-lg mb-2">Energy efficient</h3>
                            <p className="text-slate-600 text-sm">New homes are built to the latest environmental standards, saving you money on your bills.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200">
                            <h3 className="font-bold text-lg mb-2">Buying schemes</h3>
                            <p className="text-slate-600 text-sm">Take advantage of schemes like Shared Ownership to get on the ladder sooner.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
