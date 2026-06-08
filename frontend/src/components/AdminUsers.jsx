import React, { useEffect, useMemo, useState } from 'react';
import { FaCrown, FaEnvelope, FaPhone } from 'react-icons/fa';
import { apibaseurl, callApi } from '../lib';
import './PageTemplate.css';
import './AdminUsers.css';

const AdminUsers = ({ token }) => {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token)
            return;

        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200) {
                setUsers(res.users || []);
                setMessage('');
            } else {
                setMessage(res.message || "Failed to load admin users");
            }
        }, token);

        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if (res.code === 200)
                setRoles(res.roles || []);
        }, token);
    }, [token]);

    const roleById = useMemo(() => {
        return roles.reduce((map, role) => {
            map[role.role] = role.rolename;
            return map;
        }, {});
    }, [roles]);

    const adminUsers = useMemo(() => {
        return users.filter(user => {
            const roleName = String(roleById[user.role] || '').toLowerCase();
            return Number(user.role) === 3 || roleName === 'admin';
        });
    }, [users, roleById]);

    return (
        <div className="page-container admin-users-page">
            <div className="page-hero compact">
                <div>
                    <span className="eyebrow">Privileged Access</span>
                    <h1>Admin Users</h1>
                    <p>View administrator accounts, contact details, role status, and account readiness.</p>
                </div>
                <div className="hero-status">
                    <span>Total Admins</span>
                    <strong>{adminUsers.length}</strong>
                </div>
            </div>

            {message && <div className="notice-card">{message}</div>}

            <div className="admin-user-grid">
                {adminUsers.length === 0 && !message ? (
                    <div className="card">
                        <h2>No Admin Users</h2>
                        <p>No administrator users are available from the current data.</p>
                    </div>
                ) : (
                    adminUsers.map((user) => (
                        <div className="admin-user-card" key={user.id}>
                            <div className="admin-user-top">
                                <img src="/user.png" alt="" />
                                <div>
                                    <h2>{user.fullname || user.email || `Admin #${user.id}`}</h2>
                                    <span><FaCrown /> {roleById[user.role] || "Admin"}</span>
                                </div>
                            </div>
                            <div className="admin-user-meta">
                                <span><FaEnvelope /> {user.email || "No email"}</span>
                                <span><FaPhone /> {user.phone || "No phone"}</span>
                            </div>
                            <div className="admin-user-footer">
                                <span>ID: {user.id}</span>
                                <strong>{user.status || "Active"}</strong>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default AdminUsers;
