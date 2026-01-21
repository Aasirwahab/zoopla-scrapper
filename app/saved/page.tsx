'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PropertyCard from '@/components/PropertyCard';
import Link from 'next/link';

export default function SavedPropertiesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchSavedProperties();
        }
    }, [status, router]);

    const fetchSavedProperties = async () => {
        try {
            const res = await fetch('/api/saved');
            if (res.ok) {
                const data = await res.json();
                setProperties(data);
            }
        } catch (error) {
            console.error('Failed to fetch saved properties', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-20 flex justify-center items-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zoopla-purple"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-8 pb-12">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <h1 className="text-3xl font-bold text-slate-900 mb-8">Saved properties</h1>

                {properties.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-slate-200">
                        <div className="text-6xl mb-4">❤️</div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">You haven't saved any properties yet</h2>
                        <p className="text-slate-600 mb-8">Start your search to find your dream home.</p>
                        <Link href="/scanner" className="bg-zoopla-purple text-white px-6 py-3 rounded-md font-bold hover:bg-zoopla-purple-light transition-colors">
                            Search for homes
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {properties.map((property) => (
                            // transform DB property structure to match PropertyCard props if needed
                            // Database schema: id, zooplaId, title, price, address, image, etc.
                            // PropertyCard expects { property: ... }
                            <div key={property.id} className="h-[200px]">
                                <PropertyCard
                                    property={{
                                        id: property.zooplaId,
                                        title: property.title,
                                        price: property.price,
                                        address: property.address,
                                        bedrooms: property.bedrooms?.toString(),
                                        bathrooms: property.bathrooms?.toString(),
                                        image: property.image,
                                        link: property.link,
                                        description: '', // Optional in card
                                        propertyType: property.propertyType
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
