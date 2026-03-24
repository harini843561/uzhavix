import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(form.username, form.password);
      navigate(user.role === 'farmer' ? '/farmer/dashboard' : '/home');
    } catch {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="form-container">
      <h2>Login</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="form-group">
          <label>Username</label>
          <input name="username" value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input name="password" type="password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button type="submit" className="btn btn-green btn-full" style={{ marginTop: 8 }}>
          Login
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14 }}>
        No account?{' '}
        <span style={{ color: '#2e7d32', cursor: 'pointer' }} onClick={() => navigate('/register')}>
          Register here
        </span>
      </p>
    </div>
  );
}
