import React, { useEffect, useMemo, useState } from "react";

function UserPage() {

  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [email, setEmail] = useState("");

  const [searchText, setSearchText] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {

    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const fetchUserData = async () => {

      try {

        const adminResponse = await fetch(
          "http://127.0.0.1:5000/check-admin",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (adminResponse.status === 200) {
          window.location.href = "/adminpage";
          return;
        }

        const response = await fetch(
          "http://127.0.0.1:5000/my-attendance",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (data.status === "success") {
          setAttendance(data.attendance);

          if (data.attendance.length > 0) {
            setEmail(data.attendance[0].email);
          }
        }

        setLoading(false);

      } catch (error) {
        console.log(error);
        alert("Server Error");
      }
    };

    fetchUserData();

  }, []);

  const months = useMemo(() => {

    const monthSet = new Set();

    attendance.forEach((item) => {

      const date = new Date(item.datetime);

      const month = date.toLocaleString("default", {
        month: "long"
      });

      monthSet.add(month);
    });

    return ["All", ...monthSet];

  }, [attendance]);

  const filteredAttendance = useMemo(() => {

    return attendance.filter((item) => {

      const dateObj = new Date(item.datetime);

      const month = dateObj.toLocaleString("default", {
        month: "long"
      });

      const formattedDate = dateObj.toISOString().split("T")[0];

      const matchesSearch = item.email
        .toLowerCase()
        .includes(searchText.toLowerCase());

      const matchesMonth =
        selectedMonth === "All" || month === selectedMonth;

      const matchesDate =
        selectedDate === "" || formattedDate === selectedDate;

      return matchesSearch && matchesMonth && matchesDate;

    });

  }, [attendance, searchText, selectedMonth, selectedDate]);

  if (loading) {

    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-lg">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white p-6">

      {/* HEADER WITH RAG BUTTON */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">

        <div>
          <h1 className="text-4xl font-bold tracking-wide">
            Student Dashboard
          </h1>
          <p className="text-gray-400 mt-2">
            Manage and track attendance records.
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">

          {/* 🔥 RAG BUTTON */}
          <button
            onClick={() => window.open("http://localhost:3005/", "_blank")}
            className="bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-xl transition shadow-lg"
          >
            RAG System
          </button>

          {/* LOGOUT */}
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/login";
            }}
            className="bg-red-500 hover:bg-red-600 px-5 py-3 rounded-xl transition shadow-lg"
          >
            Logout
          </button>

        </div>

      </div>

      {/* PROFILE CARD */}
      <div className="mt-8 bg-white/10 border border-white/20 backdrop-blur-md rounded-3xl p-6 shadow-2xl">

        <div className="flex items-center justify-between flex-wrap gap-4">

          <div>
            <h2 className="text-3xl font-semibold">Welcome 👋</h2>
            <p className="text-gray-300 mt-2 break-all">{email}</p>
          </div>

          <div className="bg-indigo-500/20 px-6 py-4 rounded-2xl border border-indigo-400/20">
            <p className="text-gray-300 text-sm">Total Attendance</p>
            <h2 className="text-3xl font-bold mt-1">{attendance.length}</h2>
          </div>

        </div>

      </div>

      {/* FILTERS */}
      <div className="mt-8 bg-white/10 border border-white/20 backdrop-blur-md rounded-3xl p-6 shadow-xl">

        <h2 className="text-2xl font-semibold mb-6">Filters</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <input
            type="text"
            placeholder="Search by email"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="bg-black/30 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
          />

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-black/30 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
          >
            {months.map((month, index) => (
              <option key={index} value={month}>
                {month}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-black/30 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
          />

        </div>

      </div>

      {/* TABLE */}
      <div className="mt-8 bg-white/10 border border-white/20 backdrop-blur-md rounded-3xl p-6 shadow-xl overflow-x-auto">

        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">

          <h2 className="text-2xl font-semibold">Attendance Records</h2>

          <div className="text-sm text-gray-400">
            Showing {filteredAttendance.length} records
          </div>

        </div>

        <table className="w-full min-w-[700px]">

          <thead>
            <tr className="border-b border-gray-700 text-gray-300 uppercase text-sm">
              <th className="text-left p-4">#</th>
              <th className="text-left p-4">Date</th>
              <th className="text-left p-4">Month</th>
              <th className="text-left p-4">Time</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Subject</th>
            </tr>
          </thead>

          <tbody>

            {filteredAttendance.length > 0 ? (

              filteredAttendance.map((item, index) => {

                const dateObj = new Date(item.datetime);

                return (
                  <tr key={index} className="border-b border-gray-800 hover:bg-white/5 transition">

                    <td className="p-4">{index + 1}</td>
                    <td className="p-4">{dateObj.toLocaleDateString()}</td>
                    <td className="p-4">{dateObj.toLocaleString("default", { month: "long" })}</td>
                    <td className="p-4">{dateObj.toLocaleTimeString()}</td>
                    <td className="p-4">
                      <span className="bg-green-500/20 text-green-400 px-4 py-1 rounded-full text-sm border border-green-400/20">
                        Present
                      </span>
                    </td>
                    <td className="p-4">AI Attendance</td>

                  </tr>
                );
              })

            ) : (
              <tr>
                <td colSpan="6" className="text-center py-10 text-gray-400">
                  No attendance records found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default UserPage;