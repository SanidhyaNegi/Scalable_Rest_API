import { useEffect, useState } from 'react';
import api from '../api';
import TaskModal from '../components/TaskModal';
import StatusPanel from '../components/StatusPanel';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/v1/tasks${showAll ? '?all=true' : ''}`);
      setTasks(response.data.data || []);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [showAll]);

  const handleCreateTask = async (payload) => {
    try {
      const response = await api.post('/v1/tasks', payload);
      setTasks((prev) => [response.data.data, ...prev]);
      setShowModal(false);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to create task');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const response = await api.put(`/v1/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((task) => (task.id === taskId ? response.data.data : task)));
      setError('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to update task');
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await api.delete(`/v1/tasks/${taskId}`);
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
      setError('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to delete task');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Welcome back, {user?.email || 'user'}.</p>
          </div>
          <div className="flex gap-2">
            {user?.role === 'ADMIN' ? (
              <button className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-700" onClick={() => setShowAll((prev) => !prev)}>
                {showAll ? 'Show My Tasks' : 'View All User Tasks'}
              </button>
            ) : null}
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
        {user?.role === 'ADMIN' ? (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            Administrative view enabled. You can inspect all tasks across the system.
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <StatusPanel />
          </div>

          <div className="lg:col-span-2">
            {/* existing tasks list and controls remain here (no structural change) */}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-lg font-medium text-slate-700">Tasks</h2>
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white" onClick={() => setShowModal(true)}>
            Add Task
          </button>
        </div>

        {error ? <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div> : null}

        {loading ? (
          <div className="mt-6 text-sm text-slate-500">Loading tasks…</div>
        ) : tasks.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No tasks yet. Create one to get started.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tasks.map((task) => (
              <div key={task.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-800">{task.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{task.description || 'No description provided.'}</p>
                  </div>
                  <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">{task.status}</span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <select
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm"
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                  >
                    <option value="TODO">TODO</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="DONE">DONE</option>
                  </select>
                  <button className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600" onClick={() => handleDelete(task.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TaskModal isOpen={showModal} onClose={() => setShowModal(false)} onSubmit={handleCreateTask} />
    </div>
  );
};

export default Dashboard;
