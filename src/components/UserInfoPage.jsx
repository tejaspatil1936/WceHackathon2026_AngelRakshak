import { useState } from "react";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { app } from "../firebase";

const auth = getAuth(app);

function UserInfoPage() {
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");

  const createUser = () => {
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // User successfully created
        alert("User created successfully!");
        console.log(userCredential.user); // Optionally log user details
      })
      .catch((error) => {
        // Handle error during user creation
        console.error(error.message);
        alert(`Error: ${error.message}`);
      });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-6">
      <h2 className="text-2xl font-bold text-[#1E293B] mb-6">User Information</h2>
      <div className="w-full max-w-sm space-y-4">
        <input
          type="email"
          name="email"
          onChange={(e) => setemail(e.target.value)}
          value={email}
          placeholder="Enter your email"
          required
          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
        />
        <input
          type="password"
          name="password"
          onChange={(e) => setpassword(e.target.value)}
          value={password}
          placeholder="Enter your password"
          required
          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
        />

        <button
          onClick={createUser}
          className="w-full bg-[#6C3CE1] hover:bg-[#5B31C7] text-white rounded-xl px-8 py-3 font-medium text-sm shadow-sm transition-colors"
        >
          Sign Up
        </button>
      </div>
    </div>
  );
}

export default UserInfoPage;
