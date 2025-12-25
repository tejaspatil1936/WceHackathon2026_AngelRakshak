import React from "react";
import { PhoneIcon, MailIcon, QuestionMarkCircleIcon } from "@heroicons/react/solid";
import NavBar from "../components/Navbar";

const faqs = [
  {
    question: "How do I use the emergency button?",
    answer:
      "Press the emergency button to send an alert with your current location to trusted contacts and emergency services."
  },
  {
    question: "What should I do if I feel unsafe?",
    answer:
      "Immediately use the emergency button, call local authorities, or find a safe location while notifying a friend or family member."
  },
  {
    question: "How do I update my safety preferences?",
    answer:
      "Go to your settings and update the emergency contacts and your preferences for notifications."
  },
  {
    question: "What is the best way to stay safe while traveling?",
    answer:
      "Share your travel itinerary with trusted people, avoid walking alone at night, and stay aware of your surroundings."
  }
];

const HelpSection = () => {
  return (
    <div>
      <NavBar />
      <div className="min-h-screen bg-[#F8FAFC] pt-20 p-5">
        <div className="max-w-lg mx-auto">
          <h1 className="text-2xl font-bold text-[#1E293B] mb-6">Help & Support</h1>

          {/* FAQs Section */}
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-[#1E293B]">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-start mb-2">
                    <QuestionMarkCircleIcon className="h-5 w-5 text-[#6C3CE1] mr-3 mt-0.5 flex-shrink-0" />
                    <h3 className="text-sm font-medium text-[#1E293B]">{faq.question}</h3>
                  </div>
                  <p className="text-sm text-[#64748B] ml-8 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Section */}
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-[#1E293B] mb-4">Need More Help?</h2>
            <p className="text-sm text-[#64748B] mb-4">
              For urgent matters, please contact our support team directly:
            </p>
            <div className="space-y-3">
              <div className="flex items-center bg-white rounded-xl border border-[#E2E8F0] p-4">
                <MailIcon className="h-5 w-5 text-[#6C3CE1] mr-3" />
                <p className="text-sm font-medium text-[#1E293B]">support@womensafetyapp.com</p>
              </div>
              <div className="flex items-center bg-white rounded-xl border border-[#E2E8F0] p-4">
                <PhoneIcon className="h-5 w-5 text-[#6C3CE1] mr-3" />
                <p className="text-sm font-medium text-[#1E293B]">+1 (800) 123-4567</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSection;
