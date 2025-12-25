import { useState } from "react";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { app } from "../firebase";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowLeft } from "react-icons/fi";

const auth = getAuth(app);

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const navigate = useNavigate();

  // Email validation regex
  const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

  // Password strength logic
  const checkPasswordStrength = (password) => {
    if (password.length < 6) return "Weak";
    if (password.length < 8) return "Medium";
    return "Strong";
  };

  const getStrengthColor = (strength) => {
    switch (strength) {
      case "Weak": return "text-[#EF4444]";
      case "Medium": return "text-[#F59E0B]";
      case "Strong": return "text-[#10B981]";
      default: return "text-[#94A3B8]";
    }
  };

  const createUser = async () => {
    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!termsAccepted) {
      setError("You must agree to the terms and conditions.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setLoading(false);
      console.log("User created successfully");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setTermsAccepted(false);
      navigate("/homeMain");
    } catch (err) {
      setLoading(false);
      setError(err.message);
      console.error("Error creating user:", err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6 relative">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 p-2 text-[#64748B] hover:bg-[#F1F5F9] rounded-lg transition-colors"
      >
        <FiArrowLeft size={20} />
      </button>

      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Create Account</h2>
          <p className="text-sm text-[#64748B]">Join Sahayya for your safety</p>
        </div>

        <div className="space-y-4">
          {/* Email Input */}
          <div>
            <input
              type="email"
              value={email}
              placeholder="Email"
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none transition-all"
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <input
              type={passwordVisible ? "text" : "password"}
              value={password}
              placeholder="Password"
              autoComplete="new-password"
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordStrength(checkPasswordStrength(e.target.value));
              }}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none transition-all"
            />
            <div
              className="absolute right-3 top-3 cursor-pointer text-[#94A3B8]"
              onClick={() => setPasswordVisible(!passwordVisible)}
            >
              {passwordVisible ? <FiEyeOff /> : <FiEye />}
            </div>
          </div>

          {/* Password Strength */}
          {password && (
            <div className={`text-xs ${getStrengthColor(passwordStrength)}`}>
              Password Strength: {passwordStrength}
            </div>
          )}

          {/* Confirm Password Input */}
          <div>
            <input
              type={passwordVisible ? "text" : "password"}
              value={confirmPassword}
              placeholder="Confirm Password"
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none transition-all"
            />
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={() => setTermsAccepted(!termsAccepted)}
              className="h-4 w-4 accent-[#6C3CE1] rounded"
            />
            <label className="text-sm text-[#64748B]">
              I agree to the{" "}
              <a href="/terms" className="text-[#6C3CE1] hover:underline">
                terms and conditions
              </a>
            </label>
          </div>

          {/* Error Message */}
          {error && <p className="text-[#EF4444] text-xs text-center">{error}</p>}

          {/* Submit Button */}
          <button
            onClick={createUser}
            disabled={loading}
            className={`w-full bg-[#6C3CE1] hover:bg-[#5B31C7] text-white py-3.5 rounded-xl font-medium text-sm shadow-sm transition-colors ${loading ? "opacity-75 cursor-not-allowed" : ""
              }`}
          >
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </div>

        {/* Redirect to Login */}
        <p className="mt-6 text-sm text-[#64748B] text-center">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/loginPage")}
            className="text-[#6C3CE1] cursor-pointer hover:underline font-medium"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
