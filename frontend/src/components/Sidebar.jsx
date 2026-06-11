import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/authSlice';

const Sidebar = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector(state => state.auth);

    const links = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'Menu Items', path: '/menu', icon: <UtensilsCrossed size={20} /> },
        { name: 'Orders', path: '/orders', icon: <ClipboardList size={20} /> },
    ];

    return (
        <div className="sidebar-container glass">
            <div className="sidebar-header">
                <div className="sidebar-logo-icon">Z</div>
                <div className="sidebar-logo-text">Partner<span>Hub</span></div>
            </div>

            <div className="sidebar-nav">
                {links.map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                        <Link key={link.path} to={link.path} className={`nav-link ${isActive ? 'active' : ''}`}>
                            {link.icon}
                            {link.name}
                        </Link>
                    );
                })}
            </div>

            <div className="sidebar-footer">
                <div className="profile-widget">
                    <div className="profile-avatar">
                        {user?.image ? (
                            <img src={`http://localhost:5000${user.image}`} alt="profile" />
                        ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontWeight: 'bold' }}>{user?.name?.charAt(0) || 'R'}</div>
                        )}
                    </div>
                    <div className="profile-info">
                        <p className="profile-name">{user?.name || 'Restaurant'}</p>
                        <p className="profile-email">{user?.email}</p>
                    </div>
                </div>

                <button
                    onClick={() => dispatch(logout())}
                    className="logout-btn"
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
