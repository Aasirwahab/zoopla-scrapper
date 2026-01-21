import Link from 'next/link';
import { ArrowRight, Search, MapPin, TrendingUp, Home as HomeIcon } from 'lucide-react';

export default function Home() {
    return (
        <div className="bg-white">
            {/* Hero Section */}
            <section className="relative h-[550px] bg-slate-900 flex items-center justify-center overflow-hidden">
                {/* Background Overlay */}
                <div className="absolute inset-0 z-0 bg-[url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40"></div>
                <div className="absolute inset-0 z-10 bg-linear-to-t from-zoopla-purple/90 to-transparent"></div>

                <div className="relative z-20 w-full max-w-4xl px-6 text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-md">
                        We know what a home is really worth
                    </h1>
                    <p className="text-xl text-white/90 mb-10 font-medium">
                        Find homes for sale, for rent, and check house prices.
                    </p>

                    {/* Search Box */}
                    <div className="bg-white p-2 rounded-lg shadow-2xl max-w-2xl mx-auto flex flex-col md:flex-row gap-2">
                        <div className="grow relative">
                            <MapPin className="absolute left-4 top-4 text-slate-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="e.g. Oxford, NW3, or Waterloo Station"
                                className="w-full h-12 pl-12 pr-4 rounded-md border-0 bg-transparent text-lg text-slate-900 placeholder:text-slate-500 focus:ring-0"
                            />
                        </div>
                        <Link href="/scanner" className="bg-zoopla-purple hover:bg-zoopla-purple-light text-white px-8 py-3 rounded-md font-bold text-lg transition-colors flex items-center justify-center">
                            Search
                        </Link>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="py-16 bg-slate-50">
                <div className="max-w-7xl mx-auto px-6">
                    <h2 className="text-2xl font-bold text-zoopla-purple mb-8">Browse by category</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Link href="/scanner" className="group bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-slate-200 flex items-start gap-4">
                            <div className="bg-[#E9E4ED] p-3 rounded-full group-hover:bg-zoopla-purple transition-colors">
                                <HomeIcon className="h-6 w-6 text-zoopla-purple group-hover:text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-zoopla-purple mb-1">Houses for sale</h3>
                                <p className="text-slate-600">Find your next home from thousands of properties.</p>
                            </div>
                        </Link>

                        <Link href="/scanner" className="group bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-slate-200 flex items-start gap-4">
                            <div className="bg-[#E9E4ED] p-3 rounded-full group-hover:bg-zoopla-purple transition-colors">
                                <Search className="h-6 w-6 text-zoopla-purple group-hover:text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-zoopla-purple mb-1">New homes</h3>
                                <p className="text-slate-600">Discover brand new developments across the UK.</p>
                            </div>
                        </Link>

                        <Link href="#" className="group bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-slate-200 flex items-start gap-4">
                            <div className="bg-[#E9E4ED] p-3 rounded-full group-hover:bg-zoopla-purple transition-colors">
                                <TrendingUp className="h-6 w-6 text-zoopla-purple group-hover:text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-zoopla-purple mb-1">Commercial</h3>
                                <p className="text-slate-600">Search for office space, retail units and more.</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Featured Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
                    <div className="w-full md:w-1/2">
                        <img
                            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1973&auto=format&fit=crop"
                            alt="Sold prices"
                            className="rounded-2xl shadow-xl w-full h-[400px] object-cover"
                        />
                    </div>
                    <div className="w-full md:w-1/2">
                        <h2 className="text-3xl font-bold text-zoopla-purple mb-6">See what properties are selling for</h2>
                        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                            Check sold house prices in your area to get a better understanding of the market. Whether you're buying or selling, knowledge is power.
                        </p>
                        <Link href="#" className="text-zoopla-purple font-bold text-lg border-b-2 border-zoopla-purple hover:text-zoopla-purple-light hover:border-zoopla-purple-light transition-colors pb-1 inline-flex items-center gap-2">
                            Check sold prices <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Box */}
            <section className="py-16 bg-zoopla-purple text-white">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <h2 className="text-3xl font-bold mb-4">Sign up for property alerts</h2>
                    <p className="text-lg text-white/80 mb-8">
                        Be the first to know about new properties matching your criteria.
                    </p>
                    <button className="bg-white text-zoopla-purple px-8 py-3 rounded-md font-bold hover:bg-slate-100 transition-colors">
                        Create an alert
                    </button>
                </div>
            </section>
        </div>
    );
}
