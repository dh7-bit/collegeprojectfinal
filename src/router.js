import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./Welcome";
import Login from "./Login";
import UserPage from "./User";
import Idcard from "./liveidcard";
import Firstpageadmin from "./admin";
import LiveCamera from "./Liveface";
import './input.css';
import './output.css';
function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/user" element={<UserPage />} />
        <Route path="/adminpage" element={<Firstpageadmin />} />
          <Route path="/idcardchecking" element={<Idcard/>} />
            <Route path="/livecamera" element={<LiveCamera/>} />
      </Routes>
    </BrowserRouter>
  );
}

export default Router;