import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { app } from "../firebase";
import { FiMail, FiLock, FiArrowLeft } from "react-icons/fi";

const auth = getAuth(app);

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const signinUser = () => {
    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }
    setErrorMessage(""); // Reset error message
    setLoading(true); // Show loading spinner

    signInWithEmailAndPassword(auth, email, password)
      .then((value) => {
        console.log("Signin Successful", value);
        navigate("/homeMain"); // Navigate to homeMain after successful login
      })
      .catch((err) => {
        console.error("Error during sign-in:", err.message);
        setErrorMessage(`Login failed: ${err.message}`);
      })
      .finally(() => {
        setLoading(false); // Hide loading spinner
      });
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

      {/* Welcome Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#1E293B] mb-1">
          Welcome Back!
        </h2>
        <p className="text-sm text-[#64748B]">Sign in to your Sahayya account</p>
      </div>

      {/* Login Form */}
      <form
        className="flex flex-col items-center w-full max-w-sm"
        onSubmit={(e) => {
          e.preventDefault();
          signinUser();
        }}
      >
        {/* Email Input */}
        <div className="relative w-full mb-4">
          <FiMail className="absolute top-3.5 left-3 text-[#94A3B8]" />
          <input
            type="email"
            name="email"
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="Email"
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl pl-10 py-3.5 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none transition-all"
          />
        </div>

        {/* Password Input */}
        <div className="relative w-full mb-4">
          <FiLock className="absolute top-3.5 left-3 text-[#94A3B8]" />
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder="Password"
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl pl-10 py-3.5 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none transition-all"
          />
        </div>

        {/* Error Message */}
        {errorMessage && (
          <p className="text-[#EF4444] text-xs mt-1 mb-4 w-full">{errorMessage}</p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className={`w-full bg-[#6C3CE1] hover:bg-[#5B31C7] text-white py-3.5 rounded-xl font-medium text-sm shadow-sm mt-2 transition-colors ${loading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          disabled={loading}
        >
          {loading ? (
            <div className="loader" style={{ margin: "0 auto" }}></div>
          ) : (
            "Login"
          )}
        </button>
      </form>

      {/* Redirect to Sign Up */}
      <p className="mt-6 text-sm text-[#64748B]">
        Don't have an account?{" "}
        <span
          onClick={() => navigate("/signUp")}
          className="text-[#6C3CE1] cursor-pointer hover:underline font-medium"
        >
          Sign up
        </span>
      </p>
    </div>
  );
}

export default LoginPage;