import React, { useEffect, useMemo, useState } from 'react';
import './PageTemplate.css';
import './TaskManager.css';
import { apibaseurl, callApi } from '../lib';

const initialFormData = {
    title: '',
    description: '',
    assignedBy: '',
    assignedTo: '',
    dueDate: '',
    status: 'Pending'
};

const TaskManager = ({ token }) => {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [formData, setFormData] = useState(initialFormData);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token)
            return;

        loadUsers();
        loadRoles();
        loadTasks();
    }, [token]);

    const userById = useMemo(() => {
        return users.reduce((map, user) => {
            map[user.id] = user;
            return map;
        }, {});
    }, [users]);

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

    useEffect(() => {
        if (adminUsers.length > 0 && !formData.assignedBy) {
            setFormData(prev => ({
                ...prev,
                assignedBy: String(adminUsers[0].id)
            }));
        }
    }, [adminUsers, formData.assignedBy]);

    const loadUsers = () => {
        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200) {
                setUsers(res.users || []);
                setMessage('');
            } else {
                setMessage(res.message || "Failed to load users");
            }
        }, token);
    };

    const loadRoles = () => {
        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if (res.code === 200)
                setRoles(res.roles || []);
            else
                setMessage(res.message || "Failed to load roles");
        }, token);
    };

    const loadTasks = () => {
        callApi("GET", apibaseurl + "/taskservice/tasks", null, null, (res) => {
            if (res.code === 200)
                setTasks(res.tasks || []);
            else
                setMessage(res.message || "Failed to load tasks");
        }, token);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const assignTask = () => {
        if (!formData.title.trim()) {
            alert("Please enter task name");
            return;
        }

        if (!formData.assignedBy) {
            alert("Please select assigned by admin");
            return;
        }

        if (!formData.assignedTo) {
            alert("Please select a user");
            return;
        }

        const taskData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            createdBy: Number(formData.assignedBy),
            assignedTo: Number(formData.assignedTo),
            dueDate: formData.dueDate,
            status: formData.status
        };

        callApi("POST", apibaseurl + "/taskservice/tasks", taskData, null, (res) => {
            if (res.code === 200) {
                setMessage("Task assigned successfully.");
                setFormData({
                    ...initialFormData,
                    assignedBy: adminUsers[0] ? String(adminUsers[0].id) : ''
                });
                loadTasks();
            } else {
                setMessage(res.message || "Failed to assign task");
            }
        }, token);
    };

    const updateTaskStatus = (taskId, status) => {
        callApi("PUT", apibaseurl + "/taskservice/tasks/" + taskId, { status }, null, (res) => {
            if (res.code === 200)
                loadTasks();
            else
                setMessage(res.message || "Failed to update task status");
        }, token);
    };

    const getRoleLabel = (roleId) => {
        return roleById[roleId] || (roleId ? `Role ${roleId}` : 'No Role');
    };

    const getUserLabel = (userId) => {
        const user = userById[userId];
        if (!user)
            return userId ? `User #${userId}` : 'Unassigned';

        const name = user.fullname || user.email || `User #${user.id}`;
        return `${name} (ID: ${user.id}, ${getRoleLabel(user.role)})`;
    };

    return (
        <div className="page-container task-manager-page">
            <div className="page-header">
                <h1>Task Manager</h1>
            </div>

            <div className="task-manager-content">
                <div className="card assign-task-card">
                    <h2>Assign Task</h2>
                    {message && <p className="task-manager-message">{message}</p>}

                    <div className="assign-form-group">
                        <label>Task Name</label>
                        <input
                            type="text"
                            name="title"
                            className="assign-input"
                            value={formData.title}
                            onChange={handleInputChange}
                            placeholder="Enter task name"
                        />
                    </div>

                    <div className="assign-form-group">
                        <label>Task Description</label>
                        <textarea
                            name="description"
                            className="assign-textarea"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Enter task description"
                            rows="4"
                        />
                    </div>

                    <div className="assign-form-row">
                        <div className="assign-form-group">
                            <label>Assigned By</label>
                            <select
                                name="assignedBy"
                                className="assign-select"
                                value={formData.assignedBy}
                                onChange={handleInputChange}
                            >
                                {adminUsers.length === 0 ? (
                                    <option value="">No admin users available</option>
                                ) : (
                                    adminUsers.map((admin) => (
                                        <option key={admin.id} value={admin.id}>
                                            {(admin.fullname || admin.email)} (ID: {admin.id}, {getRoleLabel(admin.role)})
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        <div className="assign-form-group">
                            <label>Assigned To</label>
                            <select
                                name="assignedTo"
                                className="assign-select"
                                value={formData.assignedTo}
                                onChange={handleInputChange}
                            >
                                <option value="">Select User</option>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.fullname || user.email} (ID: {user.id}, {getRoleLabel(user.role)})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="assign-form-row">
                        <div className="assign-form-group">
                            <label>Date Selection</label>
                            <input
                                type="date"
                                name="dueDate"
                                className="assign-input"
                                value={formData.dueDate}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>

                    <div className="assign-form-group">
                        <label>Status</label>
                        <select
                            name="status"
                            className="assign-select"
                            value={formData.status}
                            onChange={handleInputChange}
                        >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <button className="assign-button" onClick={assignTask}>Assign Task</button>
                </div>

                <div className="card assigned-list-card">
                    <h2>Assigned Task List</h2>
                    {tasks.length === 0 ? (
                        <p>No assigned tasks available.</p>
                    ) : (
                        <div className="assigned-table-wrap">
                            <table className="assigned-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th>Assigned By</th>
                                        <th>Assigned To</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.map((task) => (
                                        <tr key={task.id}>
                                            <td>{task.title || task.task}</td>
                                            <td>{task.description || task.desc || '-'}</td>
                                            <td>{getUserLabel(task.createdBy)}</td>
                                            <td>{getUserLabel(task.assignedTo)}</td>
                                            <td>{task.dueDate || '-'}</td>
                                            <td>
                                                <select
                                                    className="table-status-select"
                                                    value={task.status || 'Pending'}
                                                    onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </td>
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

export default TaskManager;
