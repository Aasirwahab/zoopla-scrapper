'use client';
import { Property } from "@/lib/zoopla/scraper";
import { MapPin, Bath, BedDouble, Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from 'next/link';

interface PropertyCardProps {
    property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
    const { data: session } = useSession();
    const router = useRouter();
    const [isSaved, setIsSaved] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Check if property is saved on load (if we had a list of saved IDs property passed down, 
    // but for now we might assume we don't know initially unless we fetch all user saved IDs.
    // Optimization: The parent component could pass `isSaved` prop if it knew.
    // For simplicity efficiently, we won't auto-fetch 'isSaved' for every card individually to avoid N+1 requests.
    // Instead, we'll let the user click to save, and if already saved, handle that gracefully or toggle.
    // However, for the /saved page, we know they are saved.

    // A better approach for the search results page is to fetch user's saved IDs once and check.
    // But let's start with basic optimistic toggle for this task.

    // Note: If on /saved page, we probably want to allow removing. 

    const handleSaveToggle = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card click
        e.preventDefault();

        if (!session) {
            router.push('/login');
            return;
        }

        setIsLoading(true);

        try {
            if (isSaved) {
                // Remove
                const res = await fetch(`/api/saved/${property.id}`, { method: 'DELETE' });
                if (res.ok) setIsSaved(false);
            } else {
                // Save
                const res = await fetch('/api/saved', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(property)
                });
                if (res.ok) setIsSaved(true);
            }
        } catch (error) {
            console.error('Failed to toggle save', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Link
            href={`/property/${property.id}`}
            className="group bg-white border border-slate-200 rounded-lg overflow-hidden transition-all hover:shadow-lg hover:border-zoopla-purple/30 cursor-pointer flex flex-col md:flex-row h-full md:h-[200px] block text-left"
        >
            {/* Image Section */}
            <div className="relative w-full md:w-[280px] h-[200px] md:h-full shrink-0 bg-slate-100">
                {property.image ? (
                    <img
                        src={property.image}
                        alt={property.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/280x200?text=No+Image';
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <MapPin size={32} opacity={0.5} />
                    </div>
                )}

                {/* Status Label */}
                {property.propertyType && (
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-zoopla-purple text-white text-xs font-bold uppercase tracking-wide rounded-sm">
                        {property.propertyType}
                    </div>
                )}

                {/* Heart Icon */}
                <button
                    onClick={handleSaveToggle}
                    disabled={isLoading}
                    className={`absolute top-2 right-2 p-2 rounded-full transition-colors z-10 ${isSaved
                        ? 'bg-red-50 text-red-500'
                        : 'bg-white/90 text-slate-500 hover:text-red-500'
                        }`}
                >
                    <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
                </button>
            </div>

            {/* Info Section */}
            <div className="grow p-4 md:p-5 flex flex-col justify-between">

                <div>
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-zoopla-purple font-mono group-hover:underline decoration-2">
                            {property.price}
                        </h3>
                        <div className="text-xs text-slate-500 font-semibold border border-slate-200 px-2 py-1 rounded">
                            New Home
                        </div>
                    </div>

                    <h4 className="text-base font-medium text-slate-800 mb-1 leading-snug">
                        {property.title}
                    </h4>

                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                        {property.description}
                    </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-4 text-slate-600">
                        {property.bedrooms && (
                            <div className="flex items-center gap-1.5 text-sm font-medium">
                                <BedDouble size={16} />
                                {property.bedrooms} <span className="sr-only">Beds</span>
                            </div>
                        )}
                        {property.bathrooms && (
                            <div className="flex items-center gap-1.5 text-sm font-medium">
                                <Bath size={16} />
                                {property.bathrooms} <span className="sr-only">Baths</span>
                            </div>
                        )}
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPin size={12} />
                        <span className="max-w-[150px] truncate">{property.address}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
