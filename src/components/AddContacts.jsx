import { useState } from "react";
import { UserPlus, Trash, Phone } from "lucide-react";
import NavBar from "./Navbar";

export default function AddContacts() {
  const [contacts, setContacts] = useState(() => {
    const savedContacts = localStorage.getItem("emergencyContacts");
    return savedContacts ? JSON.parse(savedContacts) : [""];
  });
  const maxContacts = 5;

  const handleAddContact = () => {
    if (contacts.length < maxContacts) {
      setContacts([...contacts, ""]);
    }
  };

  const handleRemoveContact = (index) => {
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const handleChangeContact = (index, value) => {
    const updatedContacts = [...contacts];
    updatedContacts[index] = value;
    setContacts(updatedContacts);
  };

  const handleSaveContacts = () => {
    if (contacts.some((contact) => !contact.trim())) {
      alert("Please fill in all contact fields before saving.");
      return;
    }
    localStorage.setItem("emergencyContacts", JSON.stringify(contacts));
    alert("Emergency contacts saved successfully!");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <NavBar />

      <div className="pt-20 px-4 pb-8 flex items-center justify-center min-h-screen">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 max-w-md w-full mx-auto">
          {/* Icon */}
          <div className="flex items-center justify-center w-14 h-14 bg-[#6C3CE1]/10 text-[#6C3CE1] rounded-full mb-5 mx-auto">
            <Phone className="w-7 h-7" />
          </div>

          {/* Title */}
          <h1 className="text-xl font-bold text-[#1E293B] mb-2 text-center">
            Emergency Contacts
          </h1>
          <p className="text-sm text-[#64748B] mb-6 text-center">
            Add up to 5 trusted contacts. These contacts will be notified in
            case of an emergency with your location.
          </p>

          {/* Contact Inputs */}
          <div className="space-y-3 mb-6">
            {contacts.map((contact, index) => (
              <div key={index} className="flex items-center space-x-3">
                <input
                  type="tel"
                  placeholder={`Contact ${index + 1}`}
                  value={contact}
                  onChange={(e) =>
                    handleChangeContact(index, e.target.value)
                  }
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveContact(index)}
                  className="text-[#EF4444] hover:text-[#DC2626] transition-colors"
                  aria-label="Remove contact"
                  disabled={contacts.length === 1}
                >
                  <Trash className="w-5 h-5" />
                </button>
              </div>
            ))}
            {contacts.length < maxContacts && (
              <button
                type="button"
                onClick={handleAddContact}
                className="flex items-center justify-center w-full text-[#6C3CE1] font-medium text-sm py-2 hover:bg-[#6C3CE1]/5 rounded-xl transition-colors"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Add Contact
              </button>
            )}
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveContacts}
            className="w-full bg-[#6C3CE1] hover:bg-[#5B31C7] text-white rounded-xl py-3 font-medium text-sm shadow-sm transition-colors"
          >
            Save Contacts
          </button>

          {/* Footer */}
          <p className="text-xs text-[#94A3B8] text-center mt-4">
            Add trusted contacts to ensure they are notified during emergencies.
          </p>
        </div>
      </div>
    </div>
  );
}