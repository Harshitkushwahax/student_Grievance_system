import { useEffect, useState } from "react";

function Dashboard({ setToken }) {
  const [grievances, setGrievances] = useState([]);
  const [form, setForm] = useState({ title: "", description: "" });
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");

  // Fetch grievances
  const fetchGrievances = async () => {
    const res = await fetch("http://localhost:5000/grievances", {
      headers: {
        Authorization: token,
      },
    });

    const data = await res.json();
    setGrievances(data);
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  // Submit grievance
  const handleSubmit = async () => {
    await fetch("http://localhost:5000/grievances", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(form),
    });

    setForm({ title: "", description: "" });
    fetchGrievances();
  };

  // Delete grievance
  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/grievances/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: token,
      },
    });

    fetchGrievances();
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // Filter search
  const filtered = grievances.filter((g) =>
    g.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2>Dashboard</h2>
      <button onClick={handleLogout}>Logout</button>

      <h3>Submit Grievance</h3>
      <input
        placeholder="Title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <input
        placeholder="Description"
        value={form.description}
        onChange={(e) =>
          setForm({ ...form, description: e.target.value })
        }
      />
      <button onClick={handleSubmit}>Submit</button>

      <h3>Search</h3>
      <input
        placeholder="Search grievance"
        onChange={(e) => setSearch(e.target.value)}
      />

      <h3>All Grievances</h3>
      {filtered.map((g) => (
        <div key={g._id}>
          <h4>{g.title}</h4>
          <p>{g.description}</p>
          <button onClick={() => handleDelete(g._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;