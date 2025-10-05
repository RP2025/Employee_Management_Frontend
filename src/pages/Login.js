import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function Login() {
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const { token } = await API.login(username, password);
      API.setToken(token);
      nav("/");
    } catch {
      setErr("Invalid username or password");
    }
  };

  return (
    <div style={wrap}>
      <form onSubmit={submit} style={card}>
        <h2 style={title}>Employee Management System</h2>
        <h3 style={title}>Welcome, Please Sign-in</h3>

        {err && <div style={errorMsg}>{err}</div>}

        <label htmlFor="username-input">Username</label>
        <input
          id="username-input"
          value={username}
          onChange={(e) => setU(e.target.value)}
          required
          style={input}
        />

        <label htmlFor="password-input">Password</label>
        <input
          type="password"
          id="password-input"
          value={password}
          onChange={(e) => setP(e.target.value)}
          required
          style={input}
        />

        <button type="submit" style={btn}>
          Login
        </button>

        <div style={hint}>
          For testing use <b>admin / admin123</b>
        </div>
      </form>
    </div>
  );
}

// --- Styles ---
const wrap = {
  display: "grid",
  placeItems: "center",
  height: "100vh",
  background: "#f6f7fb",
};

const card = {
  background: "#fff",
  padding: 24,
  borderRadius: 19,
  width: 320,
  boxShadow: "0 8px 24px rgba(0,0,0,.08)",
};

const input = {
  width: "100%",
  padding: 10,
  border: "1px solid #ddd",
  borderRadius: 8,
  margin: "6px 0 16px",
  boxSizing: "border-box",
};

const btn = {
  width: "100%",
  padding: 10,
  background: "#2d6cdf",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
};

const title = {
  marginTop: 0,
  textAlign: "center",
};

const errorMsg = {
  color: "#b00020",
  marginBottom: 12,
  textAlign: "center",
};

const hint = {
  fontSize: 12,
  color: "#666",
  marginTop: 12,
  textAlign: "center",
};