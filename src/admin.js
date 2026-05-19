import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Firstpageadmin() {

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);

  // SPEECH STATES
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);

  const chatEndRef = useRef(null);

  // auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);
   
  // SPEECH TO TEXT
  useEffect(()=>{
      const fetchData = async () => {

       const res = await fetch(
        "http://127.0.0.1:5000/livemarking",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            query: chatInput.toLowerCase(),
          }),
        }
      );

    const data = await res.json();

    console.log(data);
  };

  fetchData();
  },[chatInput])
  useEffect(() => {

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-US";

    recognition.onresult = (event) => {

      let transcript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {

        transcript += event.results[i][0].transcript;
      }

      setChatInput(transcript);
    };

    recognition.onend = () => {

      setIsListening(false);
    };

    recognitionRef.current = recognition;

  }, []);

  // MIC BUTTON FUNCTION
  const handleSpeech = () => {

    if (!recognitionRef.current) return;

    if (isListening) {

      recognitionRef.current.stop();

      setIsListening(false);

    } else {

      recognitionRef.current.start();

      setIsListening(true);
    }
  };

  const sendMessage = async () => {

    if (!chatInput.trim()) return;

    const userMsg = {
      role: "admin",
      text: chatInput,
    };

    setMessages((prev) => [...prev, userMsg]);

    try {

      const res = await fetch(
        "http://127.0.0.1:5000/chat-attendance",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            query: chatInput.toLowerCase(),
          }),
        }
      );

      const data = await res.json();

      console.log(data);

      // store structured data for UI
      if (data.data) {

        setAttendanceData(data.data);
      }

      let botText = "";

      if (data.error) {

        botText = `❌ Error: ${data.error}`;

      } else if (data.result_count === 0) {

        botText = "❌ No records found";

      } else {

        botText = `📌 Found ${data.result_count} record(s)`;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: botText,
        },
      ]);

    } catch (err) {

      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: "Server error",
        },
      ]);
    }

    setChatInput("");
  };

  const handlingnormal = async () => {

    const res = await fetch(
      "http://127.0.0.1:5000/videonormal",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    console.log(data);
  };
   
  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white p-6 flex flex-col items-center">

      {/* HEADER */}
      <div className="flex justify-between w-full max-w-5xl mb-6 items-center">

        <h1 className="text-3xl font-bold">
          Admin Dashboard
        </h1>

        <div className="flex gap-3">

          <button
            onClick={() => navigate("/idcardchecking")}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl"
          >
            Open Id Camera
          </button>

          <button
            onClick={() => handlingnormal()}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl"
          >
            Open Normal Camera
          </button>

          {/* MIC BUTTON */}
          <button
            onClick={handleSpeech}
            className={`px-4 py-2 rounded-xl ${
              isListening
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {isListening
              ? "Stop Mic"
              : "Start Mic"}
          </button>

          <button
            onClick={() => {

              localStorage.removeItem("token");

              window.location.href = "/login";
            }}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl"
          >
            Logout
          </button>

        </div>

      </div>

      {/* MAIN GRID */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* CHAT */}
        <div className="bg-white/10 border border-white/20 rounded-3xl p-5 shadow-xl flex flex-col">

          <h2 className="text-xl font-semibold mb-3">
            Excel Chat Assistant
          </h2>

          {/* CHAT BOX */}
          <div className="h-[420px] overflow-y-auto p-3 space-y-3 bg-black/30 rounded-xl">

            {messages.length === 0 ? (

              <p className="text-gray-400 text-center mt-20">
                Ask something like "saksham attendance"
              </p>

            ) : (

              messages.map((m, i) => (

                <div
                  key={i}
                  className={`flex ${
                    m.role === "admin"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  <div
                    className={`px-4 py-2 rounded-2xl max-w-[80%] text-sm shadow-md ${
                      m.role === "admin"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-black"
                    }`}
                  >
                    {m.text}
                  </div>

                </div>
              ))
            )}

            <div ref={chatEndRef} />

          </div>

          {/* INPUT */}
          <div className="flex mt-4 gap-2">

            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask attendance query..."
              className="flex-1 px-4 py-2 rounded-xl bg-black/40 border border-gray-600 outline-none focus:border-blue-500"
            />

            <button
              onClick={sendMessage}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl"
            >
              Send
            </button>

          </div>

        </div>

        {/* ATTENDANCE PANEL */}
        <div className="bg-white/10 border border-white/20 rounded-3xl p-5 shadow-xl">

          <h2 className="text-xl font-semibold mb-3">
            Attendance Records
          </h2>

          <div className="h-[480px] overflow-y-auto space-y-3">

            {attendanceData.length === 0 ? (

              <p className="text-gray-400 text-center mt-20">
                No data to show
              </p>

            ) : (

              attendanceData.map((item, index) => {

                const date = new Date(item.datetime);

                return (

                  <div
                    key={index}
                    className="bg-black/40 p-4 rounded-xl border border-gray-700"
                  >

                    <div className="flex justify-between">

                      <h3 className="font-semibold text-blue-400">
                        {item.email}
                      </h3>

                      <span className="text-xs text-gray-400">
                        #{index + 1}
                      </span>

                    </div>

                    <p className="text-sm mt-2 text-gray-300">
                      📅 {date.toLocaleDateString()}
                    </p>

                    <p className="text-sm text-gray-300">
                      ⏰ {date.toLocaleTimeString()}
                    </p>

                  </div>
                );
              })
            )}

          </div>

        </div>

      </div>

    </div>
  );
}