import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFoods, addFood, updateFood, deleteFood } from '../features/foodSlice';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';

const Menu = () => {
    const dispatch = useDispatch();
    const { items: foods, loading, error } = useSelector(state => state.foods);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [submitError, setSubmitError] = useState('');

    const [formData, setFormData] = useState({
        _id: '', title: '', description: '', price: '', category: 'Starter', isAvailable: true
    });
    const [image, setImage] = useState(null);

    useEffect(() => {
        dispatch(fetchFoods({ search, category: filterCat }));
    }, [dispatch, search, filterCat]);

    const openModal = (food = null) => {
        if (food) {
            setFormData({
                _id: food._id,
                title: food.title,
                description: food.description,
                price: food.price,
                category: food.category,
                isAvailable: food.isAvailable
            });
        } else {
            setFormData({ _id: '', title: '', description: '', price: '', category: 'Starter', isAvailable: true });
        }
        setImage(null);
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        
        if (!formData.title || !formData.description || !formData.price) {
            setSubmitError('Please fill in all required fields');
            return;
        }

        if (!formData._id && !image) {
            setSubmitError('Please select an image for new items');
            return;
        }

        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('price', formData.price);
        data.append('category', formData.category);
        data.append('isAvailable', formData.isAvailable);
        if (image) data.append('image', image);

        try {
            if (formData._id) {
                await dispatch(updateFood({ id: formData._id, data })).unwrap();
            } else {
                await dispatch(addFood(data)).unwrap();
            }
            setSubmitError('');
            closeModal();
        } catch (err) {
            setSubmitError(err || 'Failed to save item');
        }
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            dispatch(deleteFood(id));
        }
    };

    const categories = ['Starter', 'Main Course', 'Dessert', 'Beverages', 'Snacks', 'Other'];

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="h1">Menu Items</h1>
                    <p className="text-muted">Manage your restaurant's food offerings</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <Plus size={18} /> Add New Item
                </button>
            </div>

            <div className="glass-card" style={{ marginBottom: '2rem' }}>
                <div className="flex align-center gap-4">
                    <div className="form-group flex-grow" style={{ marginBottom: 0, position: 'relative' }}>
                        <Search size={18} className="text-muted" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Search by name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: '40px' }}
                        />
                    </div>
                    <select
                        className="input-field w-auto"
                        value={filterCat}
                        onChange={(e) => setFilterCat(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-3 md-grid-cols-2" style={{ gap: '1.5rem' }}>
                {loading ? <p className="text-muted text-center" style={{ gridColumn: 'span 3' }}>Loading...</p> : foods.map(food => (
                    <div key={food._id} className="glass-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ height: '200px', width: '100%', position: 'relative' }}>
                            <img src={`http://localhost:5000${food.image}`} alt={food.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            {!food.isAvailable && (
                                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <span className="badge cancelled">Unavailable</span>
                                </div>
                            )}
                        </div>
                        <div style={{ padding: '1.5rem', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                            <div className="flex justify-between align-center" style={{ marginBottom: '0.5rem' }}>
                                <h3 className="h3" style={{ color: 'var(--text-main)', margin: 0, textTransform: 'none' }}>{food.title}</h3>
                                <span style={{ fontWeight: '700', color: 'var(--primary)' }}>₹{food.price}</span>
                            </div>
                            <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '1rem', flexGrow: 1 }}>{food.description}</p>

                            <div className="flex justify-between align-center">
                                <span className="badge" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>{food.category}</span>
                                <div className="flex gap-2">
                                    <button onClick={() => openModal(food)} className="btn btn-outline" style={{ padding: '6px 10px' }}><Edit2 size={16} /></button>
                                    <button onClick={() => handleDelete(food._id)} className="btn btn-danger" style={{ padding: '6px 10px' }}><Trash2 size={16} /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content glass-card animate-fade-in">
                        <div className="modal-header">
                            <h2 className="h2">{formData._id ? 'Edit Item' : 'Add New Item'}</h2>
                            <button onClick={closeModal} className="close-btn"><X size={24} /></button>
                        </div>
                        {submitError && (
                            <div style={{ padding: '1rem', background: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem', marginBottom: '1rem', border: '1px solid #fecaca' }}>
                                {submitError}
                            </div>
                        )}
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Food Title</label>
                                <input type="text" className="input-field" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="input-field" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required style={{ resize: 'none', height: '80px' }}></textarea>
                            </div>
                            <div className="grid grid-cols-2" style={{ gap: '1.25rem', marginBottom: '1.25rem' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Price (₹)</label>
                                    <input type="number" min="0" className="input-field" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Category</label>
                                    <select className="input-field" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Food Image {formData._id && '(Leave empty to keep current)'}</label>
                                <input type="file" className="input-file" accept="image/*" onChange={e => setImage(e.target.files[0])} required={!formData._id} />
                            </div>
                            <div className="form-group flex align-center gap-2">
                                <input type="checkbox" id="isAvailable" checked={formData.isAvailable} onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })} />
                                <label htmlFor="isAvailable" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Item is currently available</label>
                            </div>
                            <div className="flex justify-end gap-3" style={{ marginTop: '2rem' }}>
                                <button type="button" onClick={closeModal} className="btn btn-outline" disabled={loading}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Item'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Menu;
