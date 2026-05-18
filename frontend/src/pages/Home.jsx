import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Home() {
  const [tasks,          setTasks]          = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState("");
  const [filterStatus,   setFilterStatus]   = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  const fetchTasks = () => {
    axios
      .get(`${API}/tasks`)
      .then((res) => { setTasks(res.data); setLoading(false); })
      .catch(() => { setError("Could not load tasks. Is the backend running?"); setLoading(false); });
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await axios.delete(`${API}/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch {
      alert("Failed to delete task.");
    }
  };

  const filtered = tasks.filter((t) => {
    const matchStatus   = filterStatus   === "All" || t.status   === filterStatus;
    const matchPriority = filterPriority === "All" || t.priority === filterPriority;
    return matchStatus && matchPriority;
  });

  const count = (key, val) => tasks.filter((t) => t[key] === val).length;

  if (loading) return <p className="loading-text">Loading tasks...</p>;
  if (error)   return <p className="error-msg">{error}</p>;

  return (
    <div>
      <h2 className="page-title">Task Dashboard</h2>

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat-box"><div className="stat-num">{tasks.length}</div><div className="stat-label">Total</div></div>
        <div className="stat-box"><div className="stat-num">{count("status","Pending")}</div><div className="stat-label">Pending</div></div>
        <div className="stat-box"><div className="stat-num">{count("status","In Progress")}</div><div className="stat-label">In Progress</div></div>
        <div className="stat-box"><div className="stat-num">{count("status","Completed")}</div><div className="stat-label">Completed</div></div>
        <div className="stat-box"><div className="stat-num">{count("priority","High")}</div><div className="stat-label">High Priority</div></div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="filter-group">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
            <option value="All">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <Link to="/create" className="btn btn-primary">+ New Task</Link>
      </div>

      {/* Task Cards */}
      {filtered.length === 0 ? (
        <div className="empty-state">No tasks found for the selected filters.</div>
      ) : (
        <div className="tasks-grid">
          {filtered.map((task) => (
            <div className={`task-card priority-${task.priority}`} key={task._id}>
              <h3>{task.title}</h3>
              {task.description && <p>{task.description}</p>}
              <div className="task-meta">
                <span className={`badge badge-status-${task.status.replace(" ", "-")}`}>{task.status}</span>
                <span className={`badge badge-priority-${task.priority}`}>{task.priority} Priority</span>
              </div>
              {task.dueDate && <p className="due-date">📅 Due: {new Date(task.dueDate).toDateString()}</p>}
              <div className="card-actions">
                <Link to={`/edit/${task._id}`} className="btn btn-warning">Edit</Link>
                <button className="btn btn-danger" onClick={() => handleDelete(task._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
