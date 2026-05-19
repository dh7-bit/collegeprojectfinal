import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LiveCamera() {

  const videoRef = useRef(null);
  const streamRef = useRef(null); // 👈 store stream here

  const canvasRef = useRef(null);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [status, setStatus] = useState("Ready");

  // 📷 START CAMERA
  useEffect(() => {

    const start = async () => {

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      videoRef.current.srcObject = stream;
      streamRef.current = stream; // 👈 save stream

    };

    start();

    // cleanup on unmount
    return () => {
      stopCamera();
    };

  }, []);

  // 🛑 STOP CAMERA FUNCTION
  const stopCamera = () => {

    if (streamRef.current) {

      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    console.log("📷 Camera stopped");
  };

  // 📸 SEND FRAME
  const sendFrame = async () => {

    setStatus("Processing...");

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    const base64 = canvas.toDataURL("image/jpeg", 0.7);

    try {

      const res = await fetch("http://127.0.0.1:5000/live-verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          image: base64,
        }),
      });

      const data = await res.json();

      setStatus(data.msg || "No response");
      console.log(data);

      // =========================
      // ✅ IF FACE MATCHED STOP CAMERA
      // =========================
      if (res.ok && data.msg?.includes("Matched")) {

        stopCamera();

        setStatus("Verified ✅ Redirecting...");

        setTimeout(() => {
          navigate("/adminpage");
        }, 1000);
      }

    } catch (err) {

      console.log(err);
      setStatus("Server error ❌");
    }
  };

  return (

    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">

      <h1 className="text-xl mb-4">Live Camera Verification</h1>

      {/* VIDEO */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-[500px] rounded-xl border border-cyan-400"
      />

      {/* CANVAS */}
      <canvas ref={canvasRef} className="hidden" />

      {/* STATUS */}
      <p className="mt-4 text-lg">{status}</p>

      {/* BUTTON */}
      <button
        onClick={sendFrame}
        className="mt-4 bg-blue-500 px-6 py-2 rounded-lg hover:bg-blue-600"
      >
        Capture & Verify
      </button>

    </div>
  );
}