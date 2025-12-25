import React, { useState, useEffect } from "react";
import { FaUser, FaEnvelope, FaPhone, FaHome, FaHeartbeat, FaEdit } from "react-icons/fa";
import { motion } from "framer-motion";
import NavBar from "./Navbar";

function ProfilePage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    emergencyContact: "",
  });
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);

  // Check if form data is already saved in localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("profileData");
    if (savedData) {
      setFormData(JSON.parse(savedData));
      setIsFormSubmitted(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem("profileData", JSON.stringify(formData));
    setIsFormSubmitted(true);
  };

  const handleEdit = () => {
    setIsFormSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <NavBar />
      <div className="pt-20 px-5 pb-8 flex flex-col items-center">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-6">
          My Profile
        </h1>

        {isFormSubmitted ? (
          // Display Profile Information
          <motion.div
            className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-lg font-semibold text-[#1E293B] mb-6 text-center">Your Information</h2>
            <div className="flex flex-col space-y-4">
              <div className="flex items-center">
                <FaUser className="text-[#6C3CE1] w-5 h-5 mr-4" />
                <p className="text-sm font-medium text-[#1E293B]">{formData.name}</p>
              </div>
              <div className="flex items-center">
                <FaEnvelope className="text-[#6C3CE1] w-5 h-5 mr-4" />
                <p className="text-sm font-medium text-[#1E293B]">{formData.email}</p>
              </div>
              <div className="flex items-center">
                <FaPhone className="text-[#6C3CE1] w-5 h-5 mr-4" />
                <p className="text-sm font-medium text-[#1E293B]">{formData.phone}</p>
              </div>
              <div className="flex items-center">
                <FaHome className="text-[#6C3CE1] w-5 h-5 mr-4" />
                <p className="text-sm font-medium text-[#1E293B]">{formData.address}</p>
              </div>
              <div className="flex items-center">
                <FaHeartbeat className="text-[#6C3CE1] w-5 h-5 mr-4" />
                <p className="text-sm font-medium text-[#1E293B]">{formData.emergencyContact}</p>
              </div>
            </div>
            <button
              className="mt-6 w-full bg-white border border-[#E2E8F0] text-[#6C3CE1] py-2.5 rounded-xl text-sm font-medium flex items-center justify-center hover:bg-[#F8FAFC] transition-colors"
              onClick={handleEdit}
            >
              <FaEdit className="mr-2 w-4 h-4" /> Edit Information
            </button>
          </motion.div>
        ) : (
          // Display Form to Fill Information
          <motion.form
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-lg font-semibold text-[#1E293B] mb-6 text-center">Fill Your Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1" htmlFor="name">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1" htmlFor="email">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1" htmlFor="phone">
                  Phone
                </label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1" htmlFor="address">
                  Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1" htmlFor="emergencyContact">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  id="emergencyContact"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="mt-6 w-full bg-[#6C3CE1] hover:bg-[#5B31C7] text-white py-3 rounded-xl font-medium text-sm shadow-sm transition-colors"
            >
              Save Information
            </button>
          </motion.form>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;