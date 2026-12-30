
import { useEffect, useState } from "react";
import "./App.css";
import Login from "./Login";

const API = "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [notices, setNotices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const loadData = async () => {
    try {
      const noticeRes = await fetch(`${API}/notices`);
      const categoryRes = await fetch(`${API}/categories`);

      const noticeData = await noticeRes.json();
      const categoryData = await categoryRes.json();

      setNotices(noticeData.data || []);
      setCategories(categoryData.data || []);
    } catch (error) {
      setMessage("Unable to connect to backend server");
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const addNotice = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !category) {
      setMessage("Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/notices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ title, description, category })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add notice");
      }

      setMessage("Notice added successfully!");
      setTitle("");
      setDescription("");
      setCategory("");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const editNotice = async (notice) => {
    const newTitle = window.prompt("Enter new title:", notice.title);
    if (newTitle === null || !newTitle.trim()) return;

    const newDescription = window.prompt(
      "Enter new description:",
      notice.description
    );
    if (newDescription === null || !newDescription.trim()) return;

    try {
      const response = await fetch(`${API}/notices/${notice._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDescription.trim(),
          category: notice.category
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Update failed");

      setMessage("Notice updated successfully!");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteNotice = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notice?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/notices/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Delete failed");

      setMessage("Notice deleted successfully!");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Digital Notice Board</h1>
          <p>College Announcement Management System</p>
        </div>

        <div>
          <span className="admin-label">
            {user.role === "admin" ? "Admin Dashboard" : "Student Dashboard"}
          </span>
          <p>Welcome, {user.name}</p>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="container">
        <section className="welcome">
          <h2>Welcome to Dashboard!</h2>
          <p>Manage your college notices and announcements.</p>
        </section>

        <section className="stats">
          <div className="stat-card">
            <h3>Total Notices</h3>
            <h2>{notices.length}</h2>
          </div>

          <div className="stat-card">
            <h3>Total Categories</h3>
            <h2>{categories.length}</h2>
          </div>
        </section>

        {user.role === "admin" && (
          <>
            <section className="panel">
              <h2>Add New Notice</h2>

              <form onSubmit={addNotice}>
                <label>Notice Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter notice title"
                  required
                />

                <label>Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter notice description"
                  required
                />

                <label>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((item) => (
                    <option key={item._id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <button type="submit" disabled={loading}>
                  {loading ? "Adding..." : "Add Notice"}
                </button>
              </form>

              {message && <p className="message">{message}</p>}
            </section>

            <section className="panel">
              <h2>Available Categories</h2>
              <div className="category-list">
                {categories.length === 0 ? (
                  <p>No categories available.</p>
                ) : (
                  categories.map((item) => (
                    <span className="category-tag" key={item._id}>
                      {item.name}
                    </span>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        <section className="panel">
          <h2>All Notices</h2>

          {notices.length === 0 ? (
            <p>No notices available.</p>
          ) : (
            <div className="notice-list">
              {notices.map((notice) => (
                <div className="notice-card" key={notice._id}>
                  <h3>{notice.title}</h3>
                  <p>{notice.description}</p>
                  <span>{notice.category}</span>

                  <small>
                    Published:{" "}
                    {new Date(notice.publishDate).toLocaleDateString()}
                  </small>

                  {user.role === "admin" && (
                    <>
                      <button onClick={() => editNotice(notice)}>
                        Edit Notice
                      </button>

                      <button onClick={() => deleteNotice(notice._id)}>
                        Delete Notice
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {message && <p className="message">{message}</p>}
      </main>
    </div>
  );
}

export default App;
