'use client';

import { useState, useEffect } from 'react';
import { Property } from '@/lib/zoopla/scraper';
import PropertyCard from '@/components/PropertyCard';
import { Search, Home, Info, AlertTriangle, CheckCircle2, Loader2, MapPin, X } from 'lucide-react';

export default function Dashboard() {
    const [postcode, setPostcode] = useState('');
    const [radius, setRadius] = useState('1');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [bedrooms, setBedrooms] = useState('');

    const [results, setResults] = useState<Property[]>([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ connected: boolean; message: string }>({
        connected: false,
        message: 'Connecting...'
    });
    const [alert, setAlert] = useState<{ type: 'error' | 'warning' | 'success'; message: string } | null>(null);
    const [searchInfo, setSearchInfo] = useState<{ postcode: string; url: string } | null>(null);

    useEffect(() => {
        async function checkHealth() {
            try {
                const res = await fetch('/api/health');
                const data = await res.json();
                if (data.apiConfigured) {
                    setStatus({ connected: true, message: 'API Connected' });
                } else {
                    setStatus({ connected: false, message: 'API Config Missing' });
                }
            } catch (e) {
                setStatus({ connected: false, message: 'Offline' });
            }
        }
        checkHealth();
    }, []);

    const handleSearch = async () => {
        if (!postcode) {
            setAlert({ type: 'error', message: 'Enter a valid postcode' });
            return;
        }

        setAlert(null);
        setLoading(true);
        setSearchInfo({
            postcode: postcode.toUpperCase(),
            url: `zoopla.co.uk/new-homes`
        });

        try {
            const response = await fetch('/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ postcode, radius, minPrice, maxPrice, bedrooms })
            });

            const data = await response.json();

            if (data.success) {
                setResults(data.properties || []);
                if (data.demo) {
                    setAlert({ type: 'warning', message: data.message || 'Demo Data Mode' });
                } else {
                    setAlert({ type: 'success', message: `${data.count} properties found` });
                }
            } else {
                setAlert({ type: 'error', message: data.error || 'Search failed' });
                setResults([]);
            }
        } catch (err) {
            setAlert({ type: 'error', message: 'Connection Error' });
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">

            {/* Page Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-zoopla-purple">
                    New homes for sale
                </h1>
                <p className="text-slate-600 mt-1">
                    Search the latest new build properties from developers across the UK.
                </p>
                <div className={`mt-4 inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded text-xs font-medium ${status.connected ? 'text-green-700' : 'text-red-700'}`}>
                    <div className={`w-2 h-2 rounded-full ${status.connected ? 'bg-green-600' : 'bg-red-600'}`}></div>
                    System Status: {status.message}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">

                {/* Search Filters Sidebar */}
                <div className="glass-card h-fit lg:sticky lg:top-24 bg-white md:p-6 space-y-6">
                    <div>
                        <h2 className="text-lg font-bold text-zoopla-purple mb-4">Filter results</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="input-label">Search area</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                    <input
                                        type="text"
                                        className="form-input pl-10"
                                        placeholder="e.g. London, NW1"
                                        value={postcode}
                                        onChange={(e) => setPostcode(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Radius</label>
                                <select
                                    className="form-input"
                                    value={radius}
                                    onChange={(e) => setRadius(e.target.value)}
                                >
                                    <option value="0">This area only</option>
                                    <option value="1">Within 1 mile</option>
                                    <option value="3">Within 3 miles</option>
                                    <option value="5">Within 5 miles</option>
                                    <option value="10">Within 10 miles</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="input-label">Min price</label>
                                    <select className="form-input px-2" value={minPrice} onChange={(e) => setMinPrice(e.target.value)}>
                                        <option value="">No min</option>
                                        <option value="100000">£100k</option>
                                        <option value="200000">£200k</option>
                                        <option value="300000">£300k</option>
                                        <option value="500000">£500k</option>
                                        <option value="1000000">£1m</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Max price</label>
                                    <select className="form-input px-2" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
                                        <option value="">No max</option>
                                        <option value="300000">£300k</option>
                                        <option value="500000">£500k</option>
                                        <option value="750000">£750k</option>
                                        <option value="1000000">£1m</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Bedrooms</label>
                                <select className="form-input" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)}>
                                    <option value="">Any beds</option>
                                    <option value="1">1+ blocks</option>
                                    <option value="2">2+ blocks</option>
                                    <option value="3">3+ blocks</option>
                                    <option value="4">4+ blocks</option>
                                </select>
                            </div>

                            <button
                                className="btn-primary mt-4"
                                onClick={handleSearch}
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : null}
                                {loading ? 'Updating...' : 'Update results'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Results Column */}
                <div className="space-y-6">
                    {/* Alerts */}
                    {alert && (
                        <div className={`p-4 rounded-md flex items-start gap-3 text-sm border ${alert.type === 'error' ? 'bg-red-50 text-red-800 border-red-200' :
                            alert.type === 'warning' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                'bg-green-50 text-green-800 border-green-200'
                            }`}>
                            {alert.type === 'error' ? <AlertTriangle size={18} /> :
                                alert.type === 'warning' ? <Info size={18} /> :
                                    <CheckCircle2 size={18} />}
                            <div>
                                <p className="font-semibold">{alert.type === 'error' ? 'Error' : alert.type === 'warning' ? 'Info' : 'Success'}</p>
                                <p>{alert.message}</p>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="bg-white rounded-lg p-12 text-center border border-slate-200">
                            <Loader2 className="h-10 w-10 text-zoopla-purple animate-spin mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-zoopla-purple">Searching properties...</h3>
                            <p className="text-slate-500">Checking Zoopla live listings</p>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                                <span className="font-bold text-zoopla-purple text-lg">{results.length} results</span>
                                <div className="text-sm text-slate-500">
                                    Sorted by: <span className="font-semibold text-zoopla-purple">Most relevant</span>
                                </div>
                            </div>
                            {results.map((p) => (
                                <PropertyCard key={p.id} property={p} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg p-16 text-center border border-slate-200">
                            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Home className="h-8 w-8 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-bold text-zoopla-purple mb-2">No properties found</h3>
                            <p className="text-slate-500 max-w-sm mx-auto">
                                Try adjusting your search area or filters to see more results.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
