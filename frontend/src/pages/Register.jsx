import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../features/authSlice';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', phone: '', address: ''
    });
    const [image, setImage] = useState(null);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, token, loading, error } = useSelector(state => state.auth);

    useEffect(() => {
        if (token || user) navigate('/');
    }, [token, user, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (image) data.append('image', image);
        dispatch(register(data));
    };

    return (
        <div className="auth-container" style={{ padding: '2rem 0' }}>
            <div className="auth-card glass-card animate-fade-in" style={{ maxWidth: '600px' }}>
                <div className="auth-header">
                    <h1 className="brand-text">Partner<span>Hub</span></h1>
                    <p className="text-muted">Register your restaurant to start getting orders.</p>
                </div>

                {error && <div className="text-danger" style={{ marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSubmit} className="grid grid-cols-2" style={{ gap: '1.25rem' }}>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label className="form-label">Restaurant Name</label>
                        <input name="name" type="text" className="input-field" placeholder="Spice Garden" value={formData.name} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input name="email" type="email" className="input-field" placeholder="admin@spicegarden.com" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input name="password" type="password" className="input-field" placeholder="••••••••" minLength="6" value={formData.password} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <input name="phone" type="text" className="input-field" placeholder="9876543210" value={formData.phone} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Restaurant Logo/Image</label>
                        <input type="file" className="input-file" accept="image/*" onChange={handleImageChange} required />
                    </div>

                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label className="form-label">Complete Address</label>
                        <input name="address" type="text" className="input-field" placeholder="12 MG Road, Surat" value={formData.address} onChange={handleChange} required />
                    </div>

                    <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Registering...' : 'Register Restaurant'}
                        </button>
                    </div>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem' }}>
                    <span className="text-muted">Already have an account? </span>
                    <Link to="/login" className="auth-link">Log in</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
