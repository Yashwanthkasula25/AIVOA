import { useEffect, useState } from "react";

function App() {
  const [companies, setCompanies] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // For add & edit form
  const [formData, setFormData] = useState({
    name: "",
    location: "",
  });

  // Fetch companies
  const fetchCompanies = async () => {
    const res = await fetch("http://127.0.0.1:8001/companies");
    const data = await res.json();
    setCompanies(data);
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Add company
  const addCompany = async () => {
    if (!formData.name || !formData.location) {
      alert("Please fill all fields");
      return;
    }

    await fetch("http://127.0.0.1:8001/companies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    setFormData({ name: "", location: "" });
    fetchCompanies();
  };

  // Edit company
  const startEdit = (company) => {
    setEditingId(company.id);
    setFormData({
      name: company.name,
      location: company.location,
    });
  };

  // Update company
  const updateCompany = async (id) => {
    await fetch(`http://127.0.0.1:8001/companies/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    setEditingId(null);
    setFormData({ name: "", location: "" });
    fetchCompanies();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Company Management</h2>

      {/* Add Company Form */}
      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Company Name"
          value={formData.name}
          onChange={(e) =>
            setFormData({ ...formData, name: e.target.value })
          }
        />
        <input
          placeholder="Location"
          value={formData.location}
          onChange={(e) =>
            setFormData({ ...formData, location: e.target.value })
          }
        />
        <button onClick={addCompany}>Add Company</button>
      </div>

      {/* Company Table */}
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Location</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {companies.map((company) => (
            <tr key={company.id}>
              <td>{company.id}</td>

              <td>
                {editingId === company.id ? (
                  <input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                ) : (
                  company.name
                )}
              </td>

              <td>
                {editingId === company.id ? (
                  <input
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                ) : (
                  company.location
                )}
              </td>

              <td>
                {editingId === company.id ? (
                  <button onClick={() => updateCompany(company.id)}>
                    Save
                  </button>
                ) : (
                  <button onClick={() => startEdit(company)}>
                    Edit
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
