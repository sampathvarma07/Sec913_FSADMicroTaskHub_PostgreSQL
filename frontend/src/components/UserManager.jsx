import React, { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import './PageTemplate.css';
import './UserManager.css';

const UserManager = ({ token }) => {
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token)
            return;

        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200) {
                setUsers(res.users || []);
                setMessage('');
            } else {
                setMessage(res.message || "Failed to load users");
            }
        }, token);
    }, [token]);

    return (
        <div className="page-container user-manager-page">
            <div className="page-header">
                <h1>User Manager</h1>
            </div>
            <div className="user-manager-content">
                <div className="card user-manager-card">
                    <h2>User Manager</h2>
                    {message && <p>{message}</p>}
                    {users.length === 0 && !message ? (
                        <p>No users available.</p>
                    ) : (
                        <div className="users-table-wrap">
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.id}</td>
                                            <td>{user.fullname}</td>
                                            <td>{user.email}</td>
                                            <td>{user.phone}</td>
                                            <td>{user.role}</td>
                                            <td>{user.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserManager;
