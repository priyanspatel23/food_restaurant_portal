import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../features/orderSlice';
import { fetchFoods } from '../features/foodSlice';
import { DollarSign, ShoppingBag, Utensils, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector(state => state.auth);
    const { items: orders, total: totalOrders } = useSelector(state => state.orders);
    const { total: totalFoods } = useSelector(state => state.foods);

    useEffect(() => {
        dispatch(fetchOrders({ page: 1, limit: 100 }));
        dispatch(fetchFoods());
    }, [dispatch]);

    const revenue = orders.reduce((acc, order) => {
        if (order.status === 'delivered') return acc + order.totalAmount;
        return acc;
    }, 0);

    const pendingOrders = orders.filter(o => ['pending', 'confirmed', 'preparing'].includes(o.status)).length;

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="h1">Dashboard</h1>
                    <p className="text-muted">Welcome back, {user?.name}</p>
                </div>
            </div>

            <div className="grid grid-cols-4 md-grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="glass-card stat-card">
                    <div className="stat-icon primary">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>Total Revenue</p>
                        <h3 className="stat-value">₹{revenue}</h3>
                    </div>
                </div>

                <div className="glass-card stat-card">
                    <div className="stat-icon accent">
                        <ShoppingBag size={24} />
                    </div>
                    <div>
                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>Total Orders</p>
                        <h3 className="stat-value">{totalOrders}</h3>
                    </div>
                </div>

                <div className="glass-card stat-card">
                    <div className="stat-icon warning">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>Pending Orders</p>
                        <h3 className="stat-value">{pendingOrders}</h3>
                    </div>
                </div>

                <div className="glass-card stat-card">
                    <div className="stat-icon success">
                        <Utensils size={24} />
                    </div>
                    <div>
                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>Menu Items</p>
                        <h3 className="stat-value">{totalFoods}</h3>
                    </div>
                </div>
            </div>

            <div className="glass-card">
                <h2 className="h2" style={{ marginBottom: '1.5rem' }}>Recent Orders</h2>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Items</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.slice(0, 5).map(order => (
                                <tr key={order._id}>
                                    <td style={{ fontWeight: '500' }}>#{order._id.substring(order._id.length - 6).toUpperCase()}</td>
                                    <td>{order.items.map(i => i.title).join(', ')}</td>
                                    <td style={{ fontWeight: '600' }}>₹{order.totalAmount}</td>
                                    <td><span className={`badge ${order.status}`}>{order.status.replace('_', ' ')}</span></td>
                                    <td className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted" style={{ padding: '2rem' }}>No recent orders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
