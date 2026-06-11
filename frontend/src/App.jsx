import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { fetchMe } from './features/authSlice';

import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import Orders from './pages/Orders';

function ProtectedRoute({ children }) {
    const { user, token } = useSelector((state) => state.auth);
    if (!user && !token) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

function App() {
    const dispatch = useDispatch();
    const { token, user } = useSelector(state => state.auth);

    useEffect(() => {
        if (token && !user) {
            dispatch(fetchMe());
        }
    }, [token, user, dispatch]);

    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/" element={
                    <ProtectedRoute>
                        <Layout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Dashboard />} />
                    <Route path="menu" element={<Menu />} />
                    <Route path="orders" element={<Orders />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;
