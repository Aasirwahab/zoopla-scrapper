'use client';

import { useState } from 'react';
import { Search, MapPin, Loader2, TrendingUp, History } from 'lucide-react';

export default function HousePricesPage() {
    const [postcode, setPostcode] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any[] | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!postcode.trim()) return;

        setLoading(true);
        setResults(null);

        try {
            const res = await fetch('/api/house-prices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ postcode })
            });
            const data = await res.json();

            if (data.success) {
                setResults(data.results);
            } else {
                // Handle error
                setResults([]);
            }
        } catch (error) {
            console.error(error);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 md:px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                        Market Insights
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">
                        Research sold house prices
                    </h1>
                    <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
                        See how much properties in your area sold for. Enter a postcode to get started.
                    </p>

                    <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={postcode}
                            onChange={(e) => setPostcode(e.target.value)}
                            className="w-full h-14 pl-12 pr-32 border-2 border-slate-200 rounded-lg text-lg outline-none focus:border-zoopla-purple transition-colors"
                            placeholder="e.g. SW1 or Manchester"
                        />
                        <button
                            type="submit"
                            className="absolute right-2 top-2 bottom-2 bg-zoopla-purple hover:bg-zoopla-purple-light text-white font-bold px-6 rounded-md transition-colors"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : 'Search'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Results */}
            <div className="max-w-4xl mx-auto px-4 py-12">
                {results ? (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-slate-900">Sold prices in {postcode.toUpperCase()}</h2>

                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            {results.map((item, i) => (
                                <div key={i} className="p-6 border-b border-slate-100 last:border-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-slate-100 rounded-lg text-slate-500">
                                            <History size={24} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-lg text-slate-900">{item.address}</div>
                                            <div className="text-slate-500 text-sm">{item.type} • Sold {item.date}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold text-green-700">{item.price}</div>
                                        <div className="text-xs text-slate-400 font-semibold uppercase">Sold Price</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 flex gap-4">
                            <TrendingUp className="text-blue-600 shrink-0" />
                            <div>
                                <h3 className="font-bold text-blue-900 mb-1">Market Trend</h3>
                                <p className="text-blue-800 text-sm">Prices in this area have risen by <strong>4.2%</strong> in the last 12 months.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg border border-slate-200">
                            <h3 className="font-bold text-lg mb-2">Why check sold prices?</h3>
                            <ul className="space-y-2 text-slate-600 list-disc list-inside">
                                <li>See what similar homes are selling for</li>
                                <li>Understand the local property market</li>
                                <li>Negotiate with confidence</li>
                            </ul>
                        </div>
                        <div className="bg-white p-6 rounded-lg border border-slate-200">
                            <h3 className="font-bold text-lg mb-2">Valuation accuracy</h3>
                            <p className="text-slate-600">
                                Sold prices are the most accurate way to value a home, as they reflect what buyers are actually paying, not just the asking price.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
