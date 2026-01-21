'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Loader2, MapPin, BedDouble, Bath, ArrowLeft, Phone, Mail, Check, Home } from 'lucide-react';
import Link from 'next/link';

export default function PropertyDetailsPage() {
    const params = useParams();
    const [property, setProperty] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        async function fetchDetails() {
            try {
                const res = await fetch(`/api/property/${params.id}`);
                const data = await res.json();
                if (data.success) {
                    setProperty(data.details);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        if (params.id) fetchDetails();
    }, [params.id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <Loader2 size={48} className="animate-spin text-zoopla-purple mb-4" />
                <h2 className="text-xl font-bold text-slate-800">Loading property details...</h2>
                <p className="text-slate-500">Fetching live data from Zoopla</p>
            </div>
        );
    }

    if (!property) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <h2 className="text-xl font-bold mb-4">Property not found</h2>
                <Link href="/" className="text-zoopla-purple hover:underline">Return Home</Link>
            </div>
        );
    }

    const images = property.images && property.images.length > 0
        ? property.images
        : [property.image || 'https://via.placeholder.com/800x600?text=No+Image'];

    return (
        <div className="min-h-screen bg-white pb-20">
            {/* Nav Back */}
            <div className="bg-slate-50 border-b border-slate-200 py-4">
                <div className="max-w-7xl mx-auto px-4">
                    <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-zoopla-purple">
                        <ArrowLeft size={16} />
                        Back to search
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 pt-6">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
                            {property.title}
                        </h1>
                        <div className="flex items-center gap-2 text-slate-600">
                            <MapPin size={20} />
                            <span className="text-lg">{property.address}, {property.postcode}</span>
                        </div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-slate-900 font-mono text-right md:text-left">
                            {property.price}
                        </div>
                        <div className="text-sm text-slate-500 text-right md:text-left">Guide price</div>
                    </div>
                </div>

                {/* Gallery */}
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4 mb-8 h-[400px] md:h-[500px]">
                    {/* Main Image */}
                    <div className="relative h-full bg-slate-100 rounded-xl overflow-hidden group">
                        <img
                            src={images[activeImage]}
                            alt="Property View"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                            {activeImage + 1} / {images.length}
                        </div>
                    </div>
                    {/* Thumbnails Grid */}
                    <div className="hidden lg:grid grid-cols-2 gap-4 h-full">
                        {images.slice(0, 4).map((img: string, i: number) => (
                            <div
                                key={i}
                                className={`relative h-full bg-slate-100 rounded-xl overflow-hidden cursor-pointer ${activeImage === i ? 'ring-4 ring-zoopla-purple' : 'opacity-80 hover:opacity-100'}`}
                                onClick={() => setActiveImage(i)}
                            >
                                <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Mobile Thumbnails Scroll */}
                <div className="lg:hidden flex gap-2 overflow-x-auto pb-6 -mt-4 mb-4">
                    {images.map((img: string, i: number) => (
                        <div
                            key={i}
                            className={`shrink-0 w-24 h-24 rounded-lg overflow-hidden ${activeImage === i ? 'ring-2 ring-zoopla-purple' : ''}`}
                            onClick={() => setActiveImage(i)}
                        >
                            <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>

                {/* Layout Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-12">

                    {/* Main Content */}
                    <div className="space-y-8">

                        {/* Key Info Bar */}
                        <div className="flex gap-8 py-6 border-y border-slate-100">
                            {property.bedrooms && (
                                <div className="flex items-center gap-2 text-slate-700 font-bold">
                                    <BedDouble className="text-zoopla-purple" />
                                    <span>{property.bedrooms} beds</span>
                                </div>
                            )}
                            {property.bathrooms && (
                                <div className="flex items-center gap-2 text-slate-700 font-bold">
                                    <Bath className="text-zoopla-purple" />
                                    <span>{property.bathrooms} baths</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2 text-slate-700 font-bold">
                                <Home className="text-zoopla-purple" />
                                <span>{property.propertyType}</span>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Property description</h2>
                            <div
                                className="prose prose-slate max-w-none text-slate-600 leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: property.description }} // Be careful with scraping HTML
                            />
                        </div>

                        {/* Features */}
                        {property.features && property.features.length > 0 && (
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 mb-4">Key features</h2>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {property.features.map((feat: string, i: number) => (
                                        <li key={i} className="flex items-start gap-2 text-slate-700">
                                            <Check size={18} className="text-green-500 mt-0.5 shrink-0" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Map Placeholder */}
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Map view</h2>
                            <div className="bg-slate-100 h-64 rounded-xl flex items-center justify-center border border-slate-200">
                                <div className="text-center text-slate-500">
                                    <MapPin size={32} className="mx-auto mb-2 opacity-50" />
                                    <p>Map location for {property.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar / Agent Card */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 sticky top-24">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Marketed by</h3>

                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-2xl font-bold text-slate-400">
                                    {property.agentName ? property.agentName.charAt(0) : 'A'}
                                </div>
                                <div>
                                    <div className="font-bold text-slate-900">{property.agentName || 'EstateScope Agent'}</div>
                                    <Link href="/find-agents" className="text-sm text-zoopla-purple hover:underline">
                                        More properties from this agent
                                    </Link>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <button className="btn-primary w-full flex items-center justify-center gap-2">
                                    <Phone size={18} /> Call agent
                                </button>
                                <button className="w-full py-3 border-2 border-slate-900 text-slate-900 font-bold rounded-md hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
                                    <Mail size={18} /> Email agent
                                </button>
                            </div>

                            <p className="text-xs text-slate-400 mt-4 text-center">
                                Reference ID: #{property.id}
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
