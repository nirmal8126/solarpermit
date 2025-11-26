
 'use client';

import { useState } from 'react';

interface CreateProjectModalProps {
  onClose: () => void;
  onCreated: () => void;
}

export default function CreateProjectModal({ onClose, onCreated }: CreateProjectModalProps) {
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateField, setStateField] = useState('');
  const [zip, setZip] = useState('');
  const [systemSize, setSystemSize] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nextStep = () => {
    setError('');
    if (step === 1) {
      if (!customerName || !customerEmail) {
        setError('Please provide customer name and email');
        return;
      }
    }
    if (step === 2) {
      if (!street || !city || !stateField || !zip) {
        setError('Please fill in the address fields');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const prevStep = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        description,
        address,
        status: 'draft',
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        address_street: street,
        address_city: city,
        address_state: stateField,
        address_zip: zip,
        system_size_kw: systemSize ? parseFloat(systemSize) : null,
      } as any;

      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create project');

      onCreated();
      onClose();
      window.location.reload();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 max-w-2xl w-full border border-gray-200">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Create New Project</h2>
          <p className="text-gray-600 text-sm">Step {step} of 3</p>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-2 flex-1 rounded-full ${s <= step ? 'bg-cyan-500' : 'bg-gray-200'}`} />
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Customer Name</label>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="John Doe" required />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Customer Email</label>
                <input value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="john@example.com" required />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Customer Phone</label>
                <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="(555) 123-4567" />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Street Address</label>
                <input value={street} onChange={(e) => setStreet(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="123 Main St" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input value={city} onChange={(e) => setCity(e.target.value)} className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="City" required />
                <input value={stateField} onChange={(e) => setStateField(e.target.value)} className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="State" maxLength={2} required />
              </div>
              <div>
                <input value={zip} onChange={(e) => setZip(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="Zip" required />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Project Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="Solar Installation - Downtown" required />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">System Size (kW)</label>
                <input value={systemSize} onChange={(e) => setSystemSize(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" type="number" step="0.1" min="0" placeholder="10.5" />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 resize-none h-24 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent" placeholder="Project details..." />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <button type="button" onClick={prevStep} className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition">Back</button>
            )}
            {step < 3 && (
              <button type="button" onClick={nextStep} className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-400 to-cyan-600 hover:from-cyan-500 hover:to-cyan-700 text-white rounded-lg transition">Next</button>
            )}
            {step === 3 && (
              <button type="submit" disabled={loading} className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition disabled:opacity-50">{loading ? 'Creating...' : 'Create Project'}</button>
            )}
            {step === 1 && (
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition">Cancel</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
