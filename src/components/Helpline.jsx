import { useState } from 'react';
import Navbar from './Navbar';

const helplines = [
  { name: 'NATIONAL EMERGENCY NUMBER', number: '112' },
  { name: 'POLICE', number: '100' },
  { name: 'FIRE', number: '101' },
  { name: 'AMBULANCE', number: '102' },
  { name: 'Disaster Management Services', number: '108' },
  { name: 'Women Helpline', number: '1091' },
  { name: 'Women Helpline - Domestic Abuse', number: '181' },
  { name: 'Air Ambulance', number: '9540161344' },
  { name: 'Aids Helpline', number: '1097' },
  { name: 'Anti Poison New Delhi', number: '1066 or 011-1066' },
  { name: 'Disaster Management N.D.M.A', number: '011-26701728-1078' },
  { name: 'EARTHQUAKE / FLOOD / DISASTER N.D.R.F', number: '011-24363260' },
  { name: 'Deputy Commissioner Of Police - Missing Child And Women', number: '1094' },
  { name: 'Railway Enquiry', number: '139' },
  { name: 'Senior Citizen Helpline', number: '1091/1291' },
  { name: 'Medical Helpline in Multiple States', number: '108' },
  { name: 'Railway Accident Emergency Service', number: '1072' },
  { name: 'Road Accident Emergency Service', number: '1073' },
  { name: 'Road Accident Emergency Service On National Highway For Private Operators', number: '1033' },
  { name: 'ORBO Centre, AIIMS (For Donation Of Organ) Delhi', number: '1060' },
  { name: 'Call Centre', number: '1551' },
  { name: 'Relief Commissioner For Natural Calamities', number: '1070' },
  { name: 'Children In Difficult Situation', number: '1098' },
  { name: 'Central Vigilance Commission', number: '1964' },
  { name: 'Tourist Helpline', number: '1363 or 1800111363' },
  { name: 'LPG Leak Helpline', number: '1906' },
];

const Helpline = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredHelplines, setFilteredHelplines] = useState(helplines);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    setFilteredHelplines(
      helplines.filter((helpline) =>
        helpline.name.toLowerCase().includes(term) ||
        helpline.number.includes(term)
      )
    );
  };

  const handleCall = (number) => {
    window.open(`tel:${number}`);
  };

  return (
    <div>
      <Navbar />
      <div className="mt-20 p-5 bg-[#F8FAFC] min-h-screen">
        {/* Title */}
        <h2 className="text-2xl font-bold text-[#1E293B] mb-4">Emergency Helpline Numbers</h2>

        {/* Search Bar */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search for a helpline..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
          />
        </div>

        {/* Helpline List */}
        <div className="space-y-2">
          {filteredHelplines.length === 0 ? (
            <p className="text-[#64748B] text-sm text-center mt-12">No helplines found</p>
          ) : (
            filteredHelplines.map((helpline, index) => (
              <div key={index} className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex justify-between items-center">
                <div className="flex-1 mr-3">
                  <h3 className="text-sm font-medium text-[#1E293B]">{helpline.name}</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">{helpline.number}</p>
                </div>
                <button
                  onClick={() => handleCall(helpline.number)}
                  className="bg-[#10B981] hover:bg-[#059669] text-white p-2.5 rounded-lg transition-colors flex-shrink-0"
                >
                  📞
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Helpline;