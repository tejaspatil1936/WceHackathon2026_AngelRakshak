import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const helplines = [
  { name: 'NATIONAL EMERGENCY NUMBER', number: '112', icon: 'emergency', color: 'text-error' },
  { name: 'POLICE', number: '100', icon: 'local_police', color: 'text-primary' },
  { name: 'FIRE', number: '101', icon: 'local_fire_department', color: 'text-tertiary' },
  { name: 'AMBULANCE', number: '102', icon: 'emergency', color: 'text-error' },
  { name: 'Women Helpline', number: '1091', icon: 'support_agent', color: 'text-secondary' },
  { name: 'Women Helpline - Domestic Abuse', number: '181', icon: 'shield', color: 'text-secondary' },
  { name: 'Disaster Management Services', number: '108', icon: 'flood', color: 'text-primary' },
  { name: 'Air Ambulance', number: '9540161344', icon: 'flight', color: 'text-tertiary' },
  { name: 'Aids Helpline', number: '1097', icon: 'health_and_safety', color: 'text-secondary' },
  { name: 'Children In Difficult Situation', number: '1098', icon: 'child_care', color: 'text-primary' },
  { name: 'Deputy Commissioner - Missing Child And Women', number: '1094', icon: 'person_search', color: 'text-secondary' },
  { name: 'Railway Enquiry', number: '139', icon: 'train', color: 'text-on-surface-variant' },
  { name: 'Senior Citizen Helpline', number: '1091/1291', icon: 'elderly', color: 'text-primary' },
  { name: 'Road Accident Emergency', number: '1073', icon: 'car_crash', color: 'text-error' },
  { name: 'Tourist Helpline', number: '1363', icon: 'tour', color: 'text-secondary' },
  { name: 'LPG Leak Helpline', number: '1906', icon: 'gas_meter', color: 'text-tertiary' },
];

const Helpline = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = helplines.filter((h) =>
    h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.number.includes(searchTerm)
  );

  return (
    <div className="bg-background text-on-surface font-body min-h-screen pb-8">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 px-6 py-5">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-container-highest/50 flex items-center justify-center active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-on-surface">arrow_back</span>
          </button>
          <h1 className="font-headline text-2xl font-bold tracking-tight">Emergency Helplines</h1>
        </div>
        <div className="glass-card rounded-lg px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-outline text-xl">search</span>
          <input
            type="text"
            placeholder="Search helplines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-outline focus:ring-0 text-sm font-medium"
          />
        </div>
      </header>

      <main className="px-6 pt-4 space-y-3">
        {filtered.length === 0 ? (
          <p className="text-on-surface-variant text-sm text-center mt-12">No helplines found</p>
        ) : (
          filtered.map((helpline, index) => (
            <div key={index} className="glass-card rounded-lg p-4 flex justify-between items-center group hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4 flex-1 mr-3">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center">
                  <span className={`material-symbols-outlined ${helpline.color}`}>{helpline.icon}</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-on-surface">{helpline.name}</h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">{helpline.number}</p>
                </div>
              </div>
              <button
                onClick={() => window.open(`tel:${helpline.number}`)}
                className="w-10 h-10 rounded-full bg-[#34D399]/20 flex items-center justify-center flex-shrink-0 active:scale-95 transition-transform hover:bg-[#34D399]/30"
              >
                <span className="material-symbols-outlined text-[#34D399]">call</span>
              </button>
            </div>
          ))
        )}
      </main>
    </div>
  );
};

export default Helpline;