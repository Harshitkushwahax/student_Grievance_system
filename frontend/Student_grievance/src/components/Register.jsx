import { useState } from "react";
import "../App.css";
function Register({ goToLogin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    course: "",
  });

  const handleRegister = async () => {
    const res = await fetch("https://student-grievance-system-9i5j.onrender.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    alert(data.msg);

    if (data.msg === "User registered successfully") {
      goToLogin();
    }
  };

  return (
    <div>
      <h2>Register</h2>

      <input placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password"
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <input placeholder="Course"
        onChange={(e) => setForm({ ...form, course: e.target.value })} />

      <button onClick={handleRegister}>Register</button>

      <p onClick={goToLogin} style={{ cursor: "pointer" }}>
        Already have account? Login
      </p>
    </div>
  );
}

export default Register;