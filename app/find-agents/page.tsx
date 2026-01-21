'use client';

import { useState, useEffect } from 'react';
import { Star, MapPin, Phone, Building2 } from 'lucide-react';

export default function FindAgentsPage() {
    const [agents, setAgents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Seed first if empty then fetch
        // In prod this would just be a fetch
        async function loadAgents() {
            try {
                // Trigger seed if needed
                await fetch('/api/agents', { method: 'POST' });

                // Fetch list
                const res = await fetch('/api/agents');
                const data = await res.json();
                if (data.success) {
                    setAgents(data.agents);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        loadAgents();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <div className="bg-zoopla-purple text-white py-12 px-4 text-center">
                <h1 className="text-3xl font-bold mb-4">Find Estate Agents</h1>
                <p className="opacity-90 max-w-xl mx-auto">
                    Browse our directory of trusted local experts to help you buy, sell, or rent your property.
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        [1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-lg shadow-sm h-64 animate-pulse"></div>
                        ))
                    ) : agents.map((agent) => (
                        <div key={agent.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold text-xl">
                                        {agent.name.charAt(0)}
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <div className="flex items-center gap-1 text-amber-400 font-bold">
                                            <Star size={16} fill="currentColor" />
                                            <span>{agent.rating}</span>
                                        </div>
                                        <div className="text-xs text-slate-400">{agent.reviews} reviews</div>
                                    </div>
                                </div>

                                <h3 className="font-bold text-lg text-slate-900">{agent.name}</h3>
                                <div className="flex items-center gap-2 text-slate-600 text-sm mb-4">
                                    <Building2 size={14} />
                                    <span>{agent.company}</span>
                                </div>

                                <div className="flex items-center gap-2 text-slate-500 text-sm mb-6">
                                    <MapPin size={14} />
                                    <span>{agent.address}</span>
                                </div>

                                <button className="w-full py-2 bg-zoopla-purple/10 text-zoopla-purple font-bold rounded-lg hover:bg-zoopla-purple hover:text-white transition-colors">
                                    Contact Agent
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
