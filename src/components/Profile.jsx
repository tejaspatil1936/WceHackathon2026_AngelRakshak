import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

function ProfilePage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    emergencyContact: "",
  });
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      // Try localStorage
      const savedData = localStorage.getItem("profileData");
      if (savedData) {
        setFormData(JSON.parse(savedData));
        setIsFormSubmitted(true);
      }

      // Try Firestore
      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setFormData(prev => ({
              ...prev,
              name: data.name || prev.name,
              phone: data.phone || user.phoneNumber || prev.phone,
              email: data.email || prev.email,
              address: data.address || prev.address,
              emergencyContact: data.emergencyContact || prev.emergencyContact,
            }));
            setIsFormSubmitted(true);
          }
        } catch (err) {
          console.error("Error loading profile:", err);
        }
      }
    };
    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    localStorage.setItem("profileData", JSON.stringify(formData));
    localStorage.setItem("userName", formData.name);

    const user = auth.currentUser;
    if (user) {
      try {
        await setDoc(doc(db, "users", user.uid), {
          ...formData,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } catch (err) {
        console.error("Error saving profile:", err);
      }
    }

    setIsFormSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-body">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 px-6 py-5 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-container-highest/50 flex items-center justify-center active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <h1 className="font-headline text-2xl font-bold tracking-tight">My Profile</h1>
      </header>

      <main className="px-6 py-8 max-w-lg mx-auto">
        {isFormSubmitted ? (
          <div className="space-y-6 animate-fadeIn">
            {/* Profile Card */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-tertiary flex items-center justify-center text-on-primary-fixed font-bold text-2xl font-headline mb-4">
                {formData.name ? formData.name.substring(0, 2).toUpperCase() : 'U'}
              </div>
              <h2 className="font-headline text-xl font-bold">{formData.name}</h2>
              <p className="text-on-surface-variant text-sm">{formData.phone}</p>
            </div>

            <div className="space-y-3">
              {[
                { icon: 'person', label: 'Name', value: formData.name },
                { icon: 'mail', label: 'Email', value: formData.email },
                { icon: 'phone', label: 'Phone', value: formData.phone },
                { icon: 'home', label: 'Address', value: formData.address },
                { icon: 'emergency', label: 'Emergency Contact', value: formData.emergencyContact },
              ].map((item, i) => (
                <div key={i} className="glass-card rounded-lg p-4 flex items-center gap-4">
                  <span className="material-symbols-outlined text-secondary">{item.icon}</span>
                  <div>
                    <p className="text-on-surface-variant text-xs uppercase tracking-wider font-bold">{item.label}</p>
                    <p className="text-on-surface font-medium text-sm">{item.value || 'Not set'}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setIsFormSubmitted(false)}
              className="w-full glass-card rounded-full py-4 text-secondary font-headline font-bold flex items-center justify-center gap-2 hover:bg-white/5 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">edit</span>
              Edit Information
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
            {[
              { id: 'name', label: 'Name', type: 'text', icon: 'person' },
              { id: 'email', label: 'Email', type: 'email', icon: 'mail' },
              { id: 'phone', label: 'Phone', type: 'tel', icon: 'phone' },
              { id: 'address', label: 'Address', type: 'text', icon: 'home' },
              { id: 'emergencyContact', label: 'Emergency Contact', type: 'tel', icon: 'emergency' },
            ].map((field) => (
              <div key={field.id} className="space-y-2">
                <label className="text-on-surface-variant text-xs uppercase tracking-wider font-bold px-1" htmlFor={field.id}>
                  {field.label}
                </label>
                <div className="glass-card rounded-lg px-5 py-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-secondary/40">
                  <span className="material-symbols-outlined text-outline text-lg">{field.icon}</span>
                  <input
                    type={field.type}
                    id={field.id}
                    name={field.id}
                    value={formData[field.id]}
                    onChange={handleChange}
                    required={field.id === 'name' || field.id === 'phone'}
                    className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-outline focus:ring-0 text-sm font-medium"
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full signature-gradient py-4 rounded-full font-headline font-bold text-on-primary-fixed text-base active:scale-95 transition-transform disabled:opacity-50 mt-4"
            >
              {loading ? 'Saving...' : 'Save Information'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

export default ProfilePage;