import React, { useState } from "react";
import { UserIcon, BellIcon, PhoneIcon, CogIcon, LockClosedIcon } from "@heroicons/react/solid";
import NavBar from "../components/Navbar";

const SettingSection = () => {
  const [notifications, setNotifications] = useState(true);
  const [emergencyContact, setEmergencyContact] = useState("+1 (800) 123-4567");

  const handleNotificationsChange = () => {
    setNotifications(!notifications);
  };

  const handleEmergencyContactChange = (event) => {
    setEmergencyContact(event.target.value);
  };

  return (
    <div>
      <NavBar />
      <div className="min-h-screen bg-[#F8FAFC] pt-20 p-5">
        <div className="max-w-lg mx-auto">
          <h1 className="text-2xl font-bold text-[#1E293B] mb-6">
            Settings
          </h1>

          <div className="space-y-3">
            {/* Profile Section */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-center space-x-4">
                <UserIcon className="h-6 w-6 text-[#6C3CE1]" />
                <div>
                  <h3 className="text-base font-medium text-[#1E293B]">Profile Settings</h3>
                  <p className="mt-0.5 text-sm text-[#64748B]">
                    Manage your personal profile information and preferences.
                  </p>
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <BellIcon className="h-6 w-6 text-[#6C3CE1]" />
                  <h3 className="text-base font-medium text-[#1E293B]">Notifications</h3>
                </div>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={handleNotificationsChange}
                  className="h-5 w-5 accent-[#6C3CE1] rounded"
                />
              </div>
              <p className="mt-2 text-sm text-[#64748B] ml-10">
                Enable or disable notifications based on your preferences.
              </p>
            </div>

            {/* Emergency Contact Settings */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-center space-x-4">
                <PhoneIcon className="h-6 w-6 text-[#6C3CE1]" />
                <div>
                  <h3 className="text-base font-medium text-[#1E293B]">Emergency Contact</h3>
                  <p className="mt-0.5 text-sm text-[#64748B]">
                    Update your emergency contact details for quick access.
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={emergencyContact}
                onChange={handleEmergencyContactChange}
                className="mt-3 w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
                placeholder="Enter emergency contact number"
              />
            </div>

            {/* General Settings */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-center space-x-4">
                <CogIcon className="h-6 w-6 text-[#6C3CE1]" />
                <div>
                  <h3 className="text-base font-medium text-[#1E293B]">General Settings</h3>
                  <p className="mt-0.5 text-sm text-[#64748B]">
                    Adjust general settings, such as theme, privacy, and security.
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-3 ml-10">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-[#1E293B]">Dark Mode</p>
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-[#6C3CE1] rounded"
                  />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-[#1E293B]">Change Password</p>
                  <button className="text-[#6C3CE1] text-sm font-medium hover:underline">Change</button>
                </div>
              </div>
            </div>

            {/* Security Section */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex items-center space-x-4">
                <LockClosedIcon className="h-6 w-6 text-[#6C3CE1]" />
                <div>
                  <h3 className="text-base font-medium text-[#1E293B]">Security</h3>
                  <p className="mt-0.5 text-sm text-[#64748B]">
                    Manage your account security settings.
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <button className="w-full bg-[#6C3CE1] hover:bg-[#5B31C7] text-white py-3 rounded-xl text-sm font-medium transition-colors">
                  Enable Two-Factor Authentication
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingSection;
