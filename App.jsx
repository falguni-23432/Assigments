import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import UseStateRegister from "./pages/UseStateRegister";
import UseStateList from "./pages/UseStateList";
import ReduxRegister from "./pages/ReduxRegister";
import ReduxList from "./pages/ReduxList";

function App() {
  return (
    <BrowserRouter>
      <nav className="p-3 bg-light border mb-3">
        <Link to="/usestate" className="me-3">useState - Invoices</Link>
        <Link to="/usestate/register" className="me-3">useState - Register</Link>
        <Link to="/redux" className="me-3">Redux - Invoices</Link>
        <Link to="/redux/register" className="me-3">Redux - Register</Link>
      </nav>
      <Routes>
        <Route path="/usestate" element={<UseStateList />} />
        <Route path="/usestate/register" element={<UseStateRegister />} />
        <Route path="/redux" element={<ReduxList />} />
        <Route path="/redux/register" element={<ReduxRegister />} />
        <Route path="/" element={<UseStateList />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
