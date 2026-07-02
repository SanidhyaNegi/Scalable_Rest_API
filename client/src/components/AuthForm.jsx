import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBanner from './StatusBanner';

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (!isLogin && !/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password)) {
        setError('Password must be at least 8 characters and include one uppercase letter and one number.');
        return;
      }

      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const response = await api.post(endpoint, form);
      const { accessToken, user } = response.data;

      login({ accessToken, user });
      setSuccess(`${isLogin ? 'Logged in' : 'Registered'} successfully. Redirecting...`);
      setTimeout(() => navigate('/dashboard'), 500);
    } catch (err) {
      const statusMessages = {
        400: 'Please check your email and password, then try again.',
        401: 'Invalid email or password.',
        409: 'This email is already registered. Use Log in instead.'
      };
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        statusMessages[err?.response?.status] ||
        err?.message ||
        'Authentication failed';
      setError(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-semibold text-slate-800">{isLogin ? 'Log in' : 'Create account'}</h1>
        <p className="mt-2 text-sm text-slate-500">Connect to your task dashboard.</p>

        {error ? <div className="mt-4"> <StatusBanner message={error} tone="error" /> </div> : null}
        {success ? <div className="mt-4"> <StatusBanner message={success} tone="success" /> </div> : null}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            minLength={isLogin ? 1 : 8}
            pattern={isLogin ? undefined : '^(?=.*[A-Z])(?=.*\\d).{8,}$'}
            title={isLogin ? undefined : 'Use at least 8 characters with one uppercase letter and one number.'}
            required
          />
          {!isLogin ? (
            <p className="text-xs text-slate-500">
              Use at least 8 characters with one uppercase letter and one number.
            </p>
          ) : null}
          <button className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700" type="submit">
            {isLogin ? 'Log in' : 'Register'}
          </button>
        </form>

        <button
          className="mt-4 text-sm text-blue-600"
          onClick={() => {
            setError('');
            setSuccess('');
            setIsLogin((prev) => !prev);
          }}
          type="button"
        >
          {isLogin ? 'Need an account? Register' : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  );
};

export default AuthForm;
