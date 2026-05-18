import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm]         = useState({ title: "", description: "", status: "Pending", priority: "Medium", dueDate: "" });
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios
      .get(`${API}/tasks/${id}`)
      .then((res) => {
        const { title, description, status, priority, dueDate } = res.data;
        setForm({ title, description, status, priority, dueDate: dueDate ? dueDate.slice(0, 10) : "" });
        setLoading(false);
      })
      .catch(() => { setError("Failed to load task."); setLoading(false); });
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) { setError("Title is required."); return; }
    setSubmitting(true);
    try {
      await axios.put(`${API}/tasks/${id}`, form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task.");
      setSubmitting(false);
    }
  };

  if (loading) return <p className="loading-text">Loading task...</p>;

  return (
    <div>
      <Link to="/" className="back-link">← Back to Tasks</Link>
      <div className="form-card">
        <h2>Edit Task</h2>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input name="title" type="text" value={form.title} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </button>
            <Link to="/" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTask;
