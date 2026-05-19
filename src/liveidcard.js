import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

function Idcard() {

  const navigate = useNavigate();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const startedRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Initializing camera...");
  const [stream, setStream] = useState(null);

  useEffect(() => {

    // 🔥 stop double execution
    if (startedRef.current) return;

    startedRef.current = true;

    const token = localStorage.getItem("token");

    // 🔥 no token
    if (!token) {
      window.location.href = "/login";
      return;
    }

    // 🔥 check admin
    const checkAdmin = async () => {

      try {

        const response = await fetch(
          "http://127.0.0.1:5000/check-admin",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        // 🔥 normal user
        if (response.status === 401) {
          navigate("/user");
          return;
        }

        // 🔥 admin verified
        startCamera();

      } catch (error) {

        console.log(error);

        setLoading(false);

        alert("Server Error");
      }
    };

    checkAdmin();

    return () => {
      stopCamera();
    };

  }, []);

  // 🔥 start camera
  const startCamera = async () => {

    try {

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true
      });

      // 🔥 wait small delay for video render
      setTimeout(() => {

        if (videoRef.current) {

          videoRef.current.srcObject = mediaStream;

          setStream(mediaStream);

          setStatus("Align your ID card inside the frame");

          setLoading(false);
        }

      }, 100);

    } catch (err) {

      console.log(err);

      setStatus("Camera access denied ❌");

      setLoading(false);
    }
  };

  // 🔥 stop camera
  const stopCamera = () => {

    if (stream) {

      stream.getTracks().forEach(track => track.stop());
    }
  };

  // 🔥 capture image
  const capture = async () => {

    setStatus("Processing... ⏳");

    const video = videoRef.current;

    const canvas = canvasRef.current;

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    const w = canvas.width;
    const h = canvas.height;

    const boxW = w * 0.6;
    const boxH = boxW / 1.6;

    const x = (w - boxW) / 2;
    const y = (h - boxH) / 2;

    const crop = ctx.getImageData(x, y, boxW, boxH);

    const temp = document.createElement("canvas");

    temp.width = boxW;
    temp.height = boxH;

    temp.getContext("2d").putImageData(crop, 0, 0);

    const base64 = temp.toDataURL("image/jpeg", 0.7);

    try {

      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://127.0.0.1:5000/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            image: base64
          })
        }
      );

      const data = await res.json();

      console.log(data);

      setStatus(data.mssg);
      if (res.ok){
  setTimeout(() => {
  // your action here
  navigate('/livecamera')
}, 2000); // 2000ms = 2 seconds
      }

    } catch (err) {

      console.log(err);

      setStatus("Server error ❌");
    }
  };

  return (

    <div className="relative w-full h-screen bg-black overflow-hidden">

      {/* VIDEO */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />

      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* ID FRAME */}
      <div className="absolute inset-0 flex items-center justify-center">

        <div className="relative w-[65%] aspect-[1.6] border-4 border-cyan-400 rounded-2xl shadow-[0_0_25px_#00ffff]">

          {/* CORNERS */}
          <div className="absolute w-6 h-6 border-t-4 border-l-4 border-white top-0 left-0"></div>

          <div className="absolute w-6 h-6 border-t-4 border-r-4 border-white top-0 right-0"></div>

          <div className="absolute w-6 h-6 border-b-4 border-l-4 border-white bottom-0 left-0"></div>

          <div className="absolute w-6 h-6 border-b-4 border-r-4 border-white bottom-0 right-0"></div>

          {/* SCAN LINE */}
          <div className="absolute w-full h-1 bg-green-400 animate-scan"></div>

        </div>

      </div>

      {/* STATUS */}
      <div className="absolute top-10 w-full text-center text-white text-sm z-20">
        {status}
      </div>

      {/* BACK BUTTON */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 bg-white/20 backdrop-blur px-4 py-2 rounded-lg text-white z-20"
      >
        ⬅ Back
      </button>

      {/* CAPTURE BUTTON */}
      <div className="absolute bottom-10 w-full flex justify-center z-20">

        <button
          onClick={capture}
          className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-xl border-4 border-white"
        ></button>

      </div>

      {/* HIDDEN CANVAS */}
      <canvas
        ref={canvasRef}
        className="hidden"
      />

      {/* LOADING OVERLAY */}
      {loading && (

        <div className="absolute inset-0 flex items-center justify-center bg-black z-50 text-white">

          <div className="text-center">

            <div className="w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>

            <p className="mt-4 text-lg">
              Verifying Account...
            </p>

          </div>

        </div>
      )}

      {/* ANIMATION */}
      <style>
        {`
        @keyframes scan {
          0% {
            top: 0;
          }

          100% {
            top: 100%;
          }
        }

        .animate-scan {
          animation: scan 2s linear infinite;
        }
        `}
      </style>

    </div>
  );
}

export default Idcard;