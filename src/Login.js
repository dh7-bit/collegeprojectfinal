import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
function Login() {
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse) => {
    console.log("Google Response:", credentialResponse);

    try {
      const response = await fetch("http://127.0.0.1:5000/googlesignup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_token: credentialResponse.credential
        }),
        credentials: "include"
      });

      const data = await response.json();

      console.log("Backend Response:", data);

      if (data.status === "success") {
        alert("Google Login Working ✔");
        localStorage.setItem('token',data.token)
        navigate('/user')
      } else {
        alert("Login Failed ❌");
      }

    } catch (error) {
      console.error("Error:", error);
      alert("Network Error ❌");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-slate-800 to-black">

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-2xl shadow-2xl text-center w-[90%] max-w-md">

        <h1 className="text-3xl font-bold text-white">
          Google Login Test
        </h1>

        <p className="text-gray-300 mt-2 text-sm">
          Click Google button to verify backend
        </p>

        <div className="mt-6 flex justify-center">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => alert("Google Login Failed ❌")}
          />
        </div>

      </div>
    </div>
  );
}

export default Login;