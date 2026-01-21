import { Users, Target, Shield, Award } from 'lucide-react';

export default function About() {
    return (
        <div className="bg-slate-950 py-24 sm:py-32">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">

                {/* Header */}
                <div className="mx-auto max-w-2xl lg:text-center mb-16">
                    <h2 className="text-base font-semibold leading-7 text-indigo-500 uppercase tracking-wide">About Us</h2>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Democratizing Property Intelligence
                    </p>
                    <p className="mt-6 text-lg leading-8 text-slate-400">
                        EstateScope was founded with a simple mission: to give every investor, home buyer, and agent access to the same high-quality data used by institutional giants.
                    </p>
                </div>

                {/* Content */}
                <div className="mx-auto max-w-2xl lg:max-w-none">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-16">
                        <div className="relative h-96 overflow-hidden rounded-2xl bg-slate-900 border border-slate-800">
                            <div className="absolute inset-0 bg-linear-to-br from-indigo-500/10 to-transparent"></div>
                            <div className="flex items-center justify-center h-full">
                                <Users size={64} className="text-indigo-400 opacity-50" />
                            </div>
                        </div>
                        <div className="flex flex-col justify-center">
                            <h3 className="text-2xl font-bold text-white mb-4">Our Story</h3>
                            <p className="text-slate-400 mb-6">
                                Started in 2024, we realized that the UK property market was opaque and fragmented. Collecting data required visiting dozens of sites or paying for expensive enterprise tools.
                            </p>
                            <p className="text-slate-400">
                                We built EstateScope to change that. By leveraging advanced data aggregation technology, we provide a unified view of the market, updated in real-time.
                            </p>
                        </div>
                    </div>

                    {/* Values */}
                    <div className="mt-24">
                        <h3 className="text-2xl font-bold text-white mb-12 text-center">Our Core Values</h3>
                        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                            {[
                                {
                                    name: 'Transparency',
                                    description: 'We believe in open data. No hidden metrics or gated insights.',
                                    icon: Target,
                                },
                                {
                                    name: 'Integrity',
                                    description: 'Our data is raw and unbiased, sourced directly from the market.',
                                    icon: Shield,
                                },
                                {
                                    name: 'Excellence',
                                    description: 'We strive for 99.9% accuracy and uptime in our data feeds.',
                                    icon: Award,
                                },
                            ].map((value) => (
                                <div key={value.name} className="flex flex-col items-center text-center p-6 bg-slate-900/50 rounded-xl border border-slate-800">
                                    <div className="mb-4 p-3 bg-indigo-500/10 rounded-full">
                                        <value.icon className="h-6 w-6 text-indigo-400" />
                                    </div>
                                    <h4 className="text-lg font-semibold text-white mb-2">{value.name}</h4>
                                    <p className="text-slate-400 text-sm">{value.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
