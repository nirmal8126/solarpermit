'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type RoofAnalysis = { roofType: string; areaSqFt: number; tilt: number; azimuth?: number; photos?: string[] };
type EquipmentSelection = { modules: string; inverters: string; mounting: string; notes?: string };
type ElectricalCalculations = { estimatedProductionKWh: number; arrayVoc: number; arrayIsc: number };

enum Step {
  Roof = 1,
  Equipment = 2,
  Electrical = 3,
  Checklist = 4,
  Generate = 5,
}

export default function PlanSetWizard() {
  const params = useParams();
  const projectId = params.id as string;
  const router = useRouter();

  const [step, setStep] = useState<Step>(Step.Roof);
  const [roof, setRoof] = useState<RoofAnalysis>({ roofType: '', areaSqFt: 0, tilt: 0 });
  const [equipment, setEquipment] = useState<EquipmentSelection>({ modules: '', inverters: '', mounting: '' });
  const [electrical, setElectrical] = useState<ElectricalCalculations>({ estimatedProductionKWh: 0, arrayVoc: 0, arrayIsc: 0 });
  const [checklistOk, setChecklistOk] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // Prefill or fetch project info if needed
  }, [projectId]);

  const next = () => setStep((s) => Math.min(5, (s + 1) as Step));
  const prev = () => setStep((s) => Math.max(1, (s - 1) as Step));

  const handleGenerate = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload = { roof, equipment, electrical, checklistOk };
      const res = await fetch(`/api/projects/${projectId}/plan-set`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `PlanSet - ${new Date().toISOString()}`, data: payload }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Failed to save plan set');
      setMessage('Plan set saved successfully. You can download or generate PDF later.');
      // Optionally navigate to plan set list or project page
      // router.push(`/projects/${projectId}`);
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-black">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-white mb-4">Automated Plan Set Generator</h1>
        <p className="text-green-200 mb-6">Five-step wizard to generate a basic plan set for permit submission.</p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            {[1,2,3,4,5].map((s) => (
              <div key={s} className={`px-3 py-1 rounded-full ${s === step ? 'bg-green-500 text-white' : 'bg-white/10 text-green-200'}`}>Step {s}</div>
            ))}
          </div>

          {step === Step.Roof && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">1. Roof Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-green-200">Roof Type</label>
                  <input value={roof.roofType} onChange={(e) => setRoof({ ...roof, roofType: e.target.value })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Area (sq ft)</label>
                  <input type="number" value={roof.areaSqFt} onChange={(e) => setRoof({ ...roof, areaSqFt: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Tilt (deg)</label>
                  <input type="number" value={roof.tilt} onChange={(e) => setRoof({ ...roof, tilt: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Azimuth (opt)</label>
                  <input type="number" value={roof.azimuth || ''} onChange={(e) => setRoof({ ...roof, azimuth: e.target.value ? parseFloat(e.target.value) : undefined })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
              </div>
            </div>
          )}

          {step === Step.Equipment && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">2. Equipment Selection</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-green-200">Modules</label>
                  <input value={equipment.modules} onChange={(e) => setEquipment({ ...equipment, modules: e.target.value })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Inverters</label>
                  <input value={equipment.inverters} onChange={(e) => setEquipment({ ...equipment, inverters: e.target.value })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Mounting</label>
                  <input value={equipment.mounting} onChange={(e) => setEquipment({ ...equipment, mounting: e.target.value })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Notes</label>
                  <input value={equipment.notes || ''} onChange={(e) => setEquipment({ ...equipment, notes: e.target.value })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
              </div>
            </div>
          )}

          {step === Step.Electrical && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">3. Electrical Calculations</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-green-200">Estimated Production (kWh/year)</label>
                  <input type="number" value={electrical.estimatedProductionKWh} onChange={(e) => setElectrical({ ...electrical, estimatedProductionKWh: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Array VOC</label>
                  <input type="number" value={electrical.arrayVoc} onChange={(e) => setElectrical({ ...electrical, arrayVoc: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
                <div>
                  <label className="text-sm text-green-200">Array ISC</label>
                  <input type="number" value={electrical.arrayIsc} onChange={(e) => setElectrical({ ...electrical, arrayIsc: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 bg-white/10 rounded" />
                </div>
              </div>
            </div>
          )}

          {step === Step.Checklist && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">4. Jurisdiction Checklist</h2>
              <p className="text-green-200 mb-3">Review common checklist items. Mark complete to proceed.</p>
              <div className="space-y-2">
                <label className="flex items-center gap-2"><input type="checkbox" checked={checklistOk} onChange={(e) => setChecklistOk(e.target.checked)} /> <span className="text-white">I confirm required documents (site plan, single-line diagram, module layout) are prepared</span></label>
              </div>
            </div>
          )}

          {step === Step.Generate && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">5. Generate & Download</h2>
              <p className="text-green-200 mb-3">Finalize and save the plan set. You can later generate a PDF from this saved plan.</p>
              <div className="bg-white/5 border border-white/10 rounded p-4">
                <h3 className="text-white font-semibold mb-2">Summary</h3>
                <pre className="text-sm text-gray-300 bg-black/10 p-3 rounded max-h-60 overflow-auto">{JSON.stringify({ roof, equipment, electrical }, null, 2)}</pre>
              </div>
              <div className="mt-4">
                <button disabled={!checklistOk || saving} onClick={handleGenerate} className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg">{saving ? 'Saving...' : 'Save Plan Set'}</button>
              </div>
              {message && <div className="mt-3 text-sm text-green-200">{message}</div>}
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button disabled={step === Step.Roof} onClick={prev} className="px-4 py-2 bg-white/10 text-white rounded">Back</button>
            {step < Step.Generate && <button onClick={next} className="px-4 py-2 bg-green-500 text-white rounded">Next</button>}
            {step === Step.Generate && <button onClick={() => setStep(Step.Roof)} className="px-4 py-2 bg-white/10 text-white rounded">Start Over</button>}
          </div>
        </div>

      </div>
    </div>
  );
}
