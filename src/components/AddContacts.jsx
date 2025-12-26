import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import BottomNavBar from './BottomNavBar';

const AddContacts = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relationship: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load contacts from Firestore
  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    const user = auth.currentUser;
    if (!user) {
      // Fallback: load from localStorage
      const local = JSON.parse(localStorage.getItem('contacts') || '[]');
      setContacts(local);
      return;
    }

    try {
      const snap = await getDocs(collection(db, 'users', user.uid, 'contacts'));
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setContacts(list);
    } catch (err) {
      console.error('Load contacts error:', err);
    }
  };

  const handleAddContact = async () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) {
      setError('Name and phone are required');
      return;
    }

    setLoading(true);
    setError('');

    const contactData = {
      name: newContact.name.trim(),
      phone: newContact.phone.trim(),
      relationship: newContact.relationship.trim() || 'Contact',
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    try {
      const user = auth.currentUser;
      if (user) {
        const docRef = await addDoc(collection(db, 'users', user.uid, 'contacts'), contactData);
        setContacts(prev => [...prev, { id: docRef.id, ...contactData }]);
      } else {
        // Fallback: localStorage
        const updated = [...contacts, { id: Date.now().toString(), ...contactData }];
        setContacts(updated);
        localStorage.setItem('contacts', JSON.stringify(updated));
      }

      setNewContact({ name: '', phone: '', relationship: '' });
      setShowModal(false);
    } catch (err) {
      console.error('Add contact error:', err);
      setError('Failed to add contact');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContact = async (contactId) => {
    try {
      const user = auth.currentUser;
      if (user) {
        await deleteDoc(doc(db, 'users', user.uid, 'contacts', contactId));
      }
      setContacts(prev => prev.filter(c => c.id !== contactId));
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const priorityContacts = contacts.slice(0, 2);
  const otherContacts = contacts.slice(2);

  return (
    <div className="text-on-surface min-h-screen pb-32 bg-background relative overflow-hidden">
      
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-transparent backdrop-blur-xl bg-white/5 shadow-2xl shadow-[#FF8D8A]/5 border-b border-white/5">
        <div className="flex justify-between items-center px-8 py-4 w-full">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden">
              <span className="material-symbols-outlined text-xl text-primary">person</span>
            </div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-[#F9F5FD]">Your Circle</h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowModal(true)}
              className="w-10 h-10 rounded-full bg-primary-fixed-dim/20 flex items-center justify-center text-primary-fixed hover:bg-primary-fixed-dim/40 transition-colors active:scale-95 duration-200"
            >
              <span className="material-symbols-outlined">add</span>
            </button>
          </div>
        </div>
      </header>

      <main className="pt-24 px-6 space-y-10 animate-fadeIn">
        {/* Priority Section */}
        {priorityContacts.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-2 px-2">
              <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              <span className="font-label text-[10px] font-extrabold tracking-[0.2em] text-primary uppercase">Priority</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {priorityContacts.map((contact) => (
                <div key={contact.id} className="glass-card rounded-lg p-6 flex items-center justify-between border-l-4 border-primary">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-tertiary flex items-center justify-center text-on-primary-fixed font-bold text-xl font-headline">
                      {contact.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-headline font-semibold text-on-surface">{contact.name}</h3>
                      <p className="text-on-surface-variant text-sm font-body">{contact.relationship}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full border border-primary/20">
                      {contact.status === 'active' ? 'ACTIVE' : 'PENDING'}
                    </span>
                    <div className="flex gap-2 text-on-surface-variant z-10">
                      <button onClick={() => window.open(`sms:${contact.phone}`)} className="hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-lg">sms</span>
                      </button>
                      <button onClick={() => window.open(`tel:${contact.phone}`)} className="hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-lg">call</span>
                      </button>
                      <button onClick={() => handleDeleteContact(contact.id)} className="hover:text-error transition-colors">
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* All Contacts Section */}
        <section className="space-y-6 pb-8">
          <div className="px-2">
            <span className="font-label text-[10px] font-extrabold tracking-[0.2em] text-on-surface-variant uppercase">
              All Contacts ({contacts.length})
            </span>
          </div>
          
          {contacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="w-20 h-20 rounded-full bg-surface-container-highest flex items-center justify-center">
                <span className="material-symbols-outlined text-on-surface-variant text-3xl">group_add</span>
              </div>
              <p className="text-on-surface-variant text-center">No contacts yet. Add your trusted circle!</p>
              <button 
                onClick={() => setShowModal(true)}
                className="signature-gradient px-8 py-3 rounded-full text-on-primary-fixed font-headline font-bold active:scale-95 transition-transform"
              >
                Add First Contact
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div key={contact.id} className="glass-card rounded-xl p-4 flex items-center justify-between group hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary font-semibold font-headline border border-outline-variant/15">
                      {contact.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-headline font-medium text-on-surface">{contact.name}</h4>
                      <p className="text-on-surface-variant text-xs font-body">{contact.relationship} • {contact.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => window.open(`tel:${contact.phone}`)} className="text-on-surface-variant group-hover:text-primary transition-colors">
                      <span className="material-symbols-outlined">call</span>
                    </button>
                    <button onClick={() => handleDeleteContact(contact.id)} className="text-on-surface-variant hover:text-error transition-colors">
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Background decorations */}
        <div className="fixed -right-24 bottom-32 w-64 h-64 bg-primary/5 blur-[120px] -z-10 rounded-full"></div>
        <div className="fixed -left-24 top-48 w-80 h-80 bg-secondary/5 blur-[140px] -z-10 rounded-full"></div>
      </main>

      {/* Add Contact Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-lg bg-surface-container-low rounded-t-3xl p-8 space-y-6 animate-fadeIn" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="font-headline text-2xl font-bold text-on-surface">Add Contact</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center">
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="glass-card rounded-lg px-5 py-4">
                <input 
                  className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-on-surface-variant/40 focus:ring-0 text-base font-medium" 
                  placeholder="Contact name" 
                  value={newContact.name}
                  onChange={e => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="glass-card rounded-lg px-5 py-4">
                <input 
                  className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-on-surface-variant/40 focus:ring-0 text-base font-medium" 
                  placeholder="Phone number" 
                  type="tel"
                  value={newContact.phone}
                  onChange={e => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div className="glass-card rounded-lg px-5 py-4">
                <input 
                  className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-on-surface-variant/40 focus:ring-0 text-base font-medium" 
                  placeholder="Relationship (e.g. Mother, Friend)" 
                  value={newContact.relationship}
                  onChange={e => setNewContact(prev => ({ ...prev, relationship: e.target.value }))}
                />
              </div>
            </div>

            {error && (
              <p className="text-error text-sm">{error}</p>
            )}

            <button 
              onClick={handleAddContact}
              disabled={loading}
              className="w-full signature-gradient py-4 rounded-full text-on-primary-fixed font-headline font-bold text-lg active:scale-95 transition-transform disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add Contact'}
            </button>
          </div>
        </div>
      )}

      <BottomNavBar />
    </div>
  );
};

export default AddContacts;