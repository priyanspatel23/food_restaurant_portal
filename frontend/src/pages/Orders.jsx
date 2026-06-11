import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFoods } from '../features/foodSlice';
import { fetchOrders, updateOrderStatus, addOrder } from '../features/orderSlice';

const Orders = () => {
    const dispatch = useDispatch();
    const { items: orders, loading: ordersLoading, page, pages } = useSelector(state => state.orders);
    const { items: foods, loading: foodsLoading } = useSelector(state => state.foods);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedFood, setSelectedFood] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');

    useEffect(() => {
        dispatch(fetchOrders({ page: 1, limit: 50, status: statusFilter }));
    }, [dispatch, statusFilter]);

    useEffect(() => {
        dispatch(fetchFoods({}));
    }, [dispatch]);

    useEffect(() => {
        if (foods.length > 0 && !selectedFood) {
            setSelectedFood(foods[0]._id);
        }
    }, [foods, selectedFood]);

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        setCreateError('');
        setCreateSuccess('');

        if (!selectedFood) {
            setCreateError('Please select a menu item to order.');
            return;
        }
        if (!deliveryAddress.trim()) {
            setCreateError('Please enter a delivery address.');
            return;
        }
        if (quantity < 1) {
            setCreateError('Quantity must be at least 1.');
            return;
        }

        const food = foods.find(item => item._id === selectedFood);
        if (!food) {
            setCreateError('Selected food item is not available.');
            return;
        }

        try {
            await dispatch(addOrder({
                items: [
                    {
                        foodId: food._id,
                        title: food.title,
                        price: food.price,
                        quantity
                    }
                ],
                deliveryAddress,
                userId: 'customer_test'
            })).unwrap();

            setCreateSuccess('Order placed successfully!');
            setDeliveryAddress('');
            setQuantity(1);
            dispatch(fetchOrders({ page: 1, limit: 50, status: statusFilter }));
        } catch (error) {
            setCreateError(error || 'Unable to place order');
        }
    };

    const handleStatusChange = (id, currentStatus, newStatus) => {
        if (window.confirm(`Update order status to ${newStatus.replace('_', ' ')}?`)) {
            dispatch(updateOrderStatus({ id, status: newStatus }));
        }
    };

    const statusProgress = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

    const getAvailableNextStatuses = (current) => {
        if (current === 'cancelled' || current === 'delivered') return [];
        const currentIndex = statusProgress.indexOf(current);
        const nextStatuses = statusProgress.slice(currentIndex + 1);
        nextStatuses.push('cancelled');
        return nextStatuses;
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ marginBottom: '1.5rem' }}>
                <div>
                    <h1 className="h1">Orders</h1>
                    <p className="text-muted">Track and manage remote orders</p>
                </div>
                <select
                    className="input-field"
                    style={{ width: 'auto', minWidth: '200px' }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Orders</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="preparing">Preparing</option>
                    <option value="out_for_delivery">Out for Delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            <div className="glass-card" style={{ marginBottom: '2rem' }}>
                <h2 className="h3" style={{ marginBottom: '1rem' }}>Place a Test Order</h2>
                {createError && <p className="text-danger" style={{ marginBottom: '1rem' }}>{createError}</p>}
                {createSuccess && <p className="text-success" style={{ marginBottom: '1rem' }}>{createSuccess}</p>}
                <div className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
                    <div className="form-group">
                        <label className="form-label">Menu Item</label>
                        <select
                            className="input-field"
                            value={selectedFood}
                            onChange={(e) => setSelectedFood(e.target.value)}
                        >
                            {foods.map(food => (
                                <option key={food._id} value={food._id}>{food.title} - ₹{food.price}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Quantity</label>
                        <input
                            className="input-field"
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                        />
                    </div>
                </div>
                <div className="form-group">
                    <label className="form-label">Delivery Address</label>
                    <textarea
                        className="input-field"
                        rows="3"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Enter a delivery address for this order"
                    />
                </div>
                <button
                    className="btn btn-primary"
                    onClick={handleCreateOrder}
                    disabled={foodsLoading || ordersLoading || !foods.length}
                >
                    {foodsLoading ? 'Loading menu...' : 'Place Order'}
                </button>
            </div>

            <div className="grid grid-cols-1" style={{ gap: '1.5rem' }}>
                {ordersLoading ? <p className="text-center text-muted">Loading orders...</p> : orders.map(order => (
                    <div key={order._id} className="glass-card" style={{ padding: '1.5rem' }}>
                        <div className="flex justify-between align-center" style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                            <div>
                                <h3 className="h3" style={{ margin: 0, textTransform: 'none', color: 'white' }}>Order #{order._id.substring(order._id.length - 8).toUpperCase()}</h3>
                                <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                                    Placed on {new Date(order.createdAt).toLocaleString()}
                                </p>
                            </div>
                            <div className="flex align-center gap-4">
                                <h2 className="h2" style={{ color: 'var(--primary)', margin: 0 }}>₹{order.totalAmount}</h2>
                                <span className={`badge ${order.status}`}>{order.status.replace('_', ' ')}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
                            <div>
                                <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Items</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between align-center">
                                            <div className="flex align-center gap-3">
                                                <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', background: 'var(--bg-surface)' }}>
                                                    <img src={item.foodId?.image ? `http://localhost:5000${item.foodId.image}` : '/vite.svg'} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                </div>
                                                <div>
                                                    <p style={{ fontWeight: '500', fontSize: '0.875rem' }}>{item.quantity}x {item.title}</p>
                                                </div>
                                            </div>
                                            <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>₹{item.price * item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ paddingLeft: '2rem', borderLeft: '1px solid var(--border)' }}>
                                <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Customer Details</h4>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <p style={{ fontSize: '0.875rem', lineHeight: '1.5' }}><strong style={{ color: 'white' }}>Delivery Address:</strong><br />{order.deliveryAddress}</p>
                                </div>

                                <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Update Status</h4>
                                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                                    {getAvailableNextStatuses(order.status).map(status => (
                                        <button
                                            key={status}
                                            onClick={() => handleStatusChange(order._id, order.status, status)}
                                            className={`btn ${status === 'cancelled' ? 'btn-danger' : 'btn-outline'}`}
                                            style={{ padding: '6px 12px', fontSize: '12px' }}
                                        >
                                            Mark as {status.replace('_', ' ')}
                                        </button>
                                    ))}
                                    {['delivered', 'cancelled'].includes(order.status) && (
                                        <p className="text-muted" style={{ fontSize: '0.875rem', fontStyle: 'italic' }}>This order is completed and cannot be updated further.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {orders.length === 0 && !ordersLoading && (
                    <div className="glass-card text-center" style={{ padding: '4rem 2rem' }}>
                        <p className="text-muted h3" style={{ textTransform: 'none' }}>No orders found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
