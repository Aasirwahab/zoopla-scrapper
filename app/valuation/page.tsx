'use client';

import { useState } from 'react';
import { CheckCircle, Home, Send } from 'lucide-react';

export default function ValuationPage() {
    const [step, setStep] = useState(1);
    const [submitted, setSubmitted] = useState(false);

    const [formData, setFormData] = useState({
        address: '',
        postcode: '',
        propertyType: 'House',
        bedrooms: '2',
        name: '',
        email: '',
        phone: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/valuation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) setSubmitted(true);
        } catch (error) {
            alert('Something went wrong');
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md text-center">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Request Received!</h1>
                    <p className="text-slate-600 mb-6">
                        Thanks {formData.name}. An agent will review your property details and contact you shortly to arrange a valuation.
                    </p>
                    <button onClick={() => window.location.href = '/'} className="btn-primary w-full">
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-slate-900 mb-4">Book a valuation</h1>
                    <p className="text-slate-600">
                        Get an accurate market valuation from a local expert.
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-zoopla-purple p-2 h-2"></div> {/* Top bar */}

                    <form onSubmit={handleSubmit} className="p-8">
                        {step === 1 ? (
                            <div className="space-y-6">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <Home size={20} className="text-zoopla-purple" />
                                    Property Details
                                </h2>

                                <div>
                                    <label className="input-label">Address</label>
                                    <input required className="form-input" placeholder="House number and street" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="input-label">Postcode</label>
                                        <input required className="form-input" placeholder="e.g. SW1 1AA" value={formData.postcode} onChange={e => setFormData({ ...formData, postcode: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="input-label">Bedrooms</label>
                                        <select className="form-input" value={formData.bedrooms} onChange={e => setFormData({ ...formData, bedrooms: e.target.value })}>
                                            {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="input-label">Property Type</label>
                                    <select className="form-input" value={formData.propertyType} onChange={e => setFormData({ ...formData, propertyType: e.target.value })}>
                                        <option>House</option>
                                        <option>Flat / Apartment</option>
                                        <option>Bungalow</option>
                                        <option>Land</option>
                                    </select>
                                </div>

                                <button type="button" onClick={() => setStep(2)} className="btn-primary w-full">Next Step</button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <Send size={20} className="text-zoopla-purple" />
                                    Contact Details
                                </h2>

                                <div>
                                    <label className="input-label">Full Name</label>
                                    <input required className="form-input" placeholder="Your name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>

                                <div>
                                    <label className="input-label">Email Address</label>
                                    <input required type="email" className="form-input" placeholder="you@example.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>

                                <div>
                                    <label className="input-label">Phone Number</label>
                                    <input required className="form-input" placeholder="07700 900000" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </div>

                                <div className="flex gap-4">
                                    <button type="button" onClick={() => setStep(1)} className="px-6 py-3 font-bold text-slate-600 hover:bg-slate-100 rounded-md transition-colors">Back</button>
                                    <button type="submit" className="btn-primary grow">Submit Request</button>
                                </div>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}
