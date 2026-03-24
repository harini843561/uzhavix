import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const DISTRICTS = ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem',
  'Tirunelveli','Vellore','Erode','Tiruppur','Dindigul'];

export default function Register() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    username: '', password: '', email: '',
    role: params.get('role') || 'customer',
    mobile: '', district: '', village: ''
  });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/users/register/', form);
      await login(form.username, form.password);
      navigate(form.role === 'farmer' ? '/farmer/dashboard' : '/home');
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Registration failed'));
    }
  };

  return (
    <div className="form-container">
      <h2>Create Account</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="form-group">
          <label>I am a</label>
          <select name="role" value={form.role} onChange={handle}>
            <option value="customer">Customer</option>
            <option value="farmer">Farmer</option>
          </select>
        </div>
        <div className="form-group">
          <label>Username</label>
          <input name="username" value={form.username} onChange={handle} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input name="password" type="password" value={form.password} onChange={handle} required />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input name="email" type="email" value={form.email} onChange={handle} />
        </div>
        <div className="form-group">
          <label>Mobile Number</label>
          <input name="mobile" value={form.mobile} onChange={handle} required />
        </div>
        <div className="form-group">
          <label>District</label>
          <select name="district" value={form.district} onChange={handle} required>
            <option value="">Select district</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        {form.role === 'farmer' && (
          <div className="form-group">
            <label>Village</label>
            <input name="village" value={form.village} onChange={handle} />
          </div>
        )}
        <button type="submit" className="btn btn-green btn-full" style={{ marginTop: 8 }}>
          Register
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14 }}>
        Already have an account?{' '}
        <span style={{ color: '#2e7d32', cursor: 'pointer' }} onClick={() => navigate('/login')}>
          Login
        </span>
      </p>
    </div>
  );
}
