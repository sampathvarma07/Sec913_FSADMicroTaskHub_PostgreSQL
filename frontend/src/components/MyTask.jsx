import React, { useState, useEffect } from 'react';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import './MyTask.css';

const MyTask = ({ token }) => {
    const [isProgress, setIsProgress] = useState(false);
    const [tasks, setTasks] = useState([]);
    const [filterStatus, setFilterStatus] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        priority: 2,
        status: 'Pending',
        dueDate: ''
    });

    useEffect(() => {
        if (token) {
            loadMyTasks();
        }
    }, [token]);

    const loadMyTasks = () => {
        setIsProgress(true);
        callApi("GET", apibaseurl + "/taskservice/mytasks", null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                setTasks(res.tasks || []);
            } else {
                alert(res.message || "Failed to load tasks");
            }
        }, token);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'priority' ? parseInt(value) : value
        }));
    };

    const createTask = () => {
        if (!formData.title.trim()) {
            alert('Please enter a task title');
            return;
        }

        setIsProgress(true);
        callApi("POST", apibaseurl + "/taskservice/tasks", formData, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                alert('Task created successfully');
                setFormData({
                    title: '',
                    description: '',
                    category: '',
                    priority: 2,
                    status: 'Pending',
                    dueDate: ''
                });
                setShowForm(false);
                loadMyTasks();
            } else {
                alert(res.message || "Failed to create task");
            }
        }, token);
    };

    const updateTaskStatus = (taskId, newStatus) => {
        setIsProgress(true);
        callApi("PUT", apibaseurl + "/taskservice/tasks/" + taskId, { status: newStatus }, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                loadMyTasks();
            } else {
                alert(res.message || "Failed to update task");
            }
        }, token);
    };

    const deleteTask = (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            setIsProgress(true);
            callApi("DELETE", apibaseurl + "/taskservice/tasks/" + taskId, null, null, (res) => {
                setIsProgress(false);
                if (res.code === 200) {
                    loadMyTasks();
                } else {
                    alert(res.message || "Failed to delete task");
                }
            }, token);
        }
    };

    const filteredTasks = filterStatus ? tasks.filter(t => t.status === filterStatus) : tasks;

    const getPriorityLabel = (priority) => {
        const priorities = { 1: 'Low', 2: 'Medium', 3: 'High' };
        return priorities[priority] || 'Medium';
    };

    const getPriorityClass = (priority) => {
        if (priority === 3) return 'priority-high';
        if (priority === 2) return 'priority-medium';
        return 'priority-low';
    };

    return (
        <div className="mytask-container">
            {isProgress && <ProgressBar />}

            <div className="mytask-header">
                <h1>Task Manager</h1>
                <button className="btn-create" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ Create Task'}
                </button>
            </div>

            {showForm && (
                <div className="task-form-container">
                    <div className="form-group">
                        <label>Task Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            placeholder="Enter task title"
                        />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Enter task description"
                                rows="3"
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Category</label>
                            <input
                                type="text"
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                placeholder="e.g., Work, Personal, Bug"
                            />
                        </div>
                        <div className="form-group">
                            <label>Priority</label>
                            <select name="priority" value={formData.priority} onChange={handleInputChange}>
                                <option value="1">Low</option>
                                <option value="2">Medium</option>
                                <option value="3">High</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Due Date</label>
                            <input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>
                    <button className="btn-submit" onClick={createTask}>Create Task</button>
                </div>
            )}

            <div className="filters-section">
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="filter-select"
                >
                    <option value="">All Tasks</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
                <div className="task-count">Showing {filteredTasks.length} task(s)</div>
            </div>

            {filteredTasks.length === 0 ? (
                <div className="empty-state">
                    <p>No tasks available</p>
                </div>
            ) : (
                <div className="tasks-grid">
                    {filteredTasks.map((task) => (
                        <div key={task.id} className="task-card">
                            <div className="task-header">
                                <h3>{task.title}</h3>
                                <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                                    {getPriorityLabel(task.priority)}
                                </span>
                            </div>
                            {task.description && <p className="task-description">{task.description}</p>}
                            {task.category && <span className="category-badge">{task.category}</span>}
                            <div className="task-footer">
                                <div className="status-section">
                                    <select
                                        value={task.status}
                                        onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                                        className={`status-select status-${task.status.toLowerCase().replace(' ', '-')}`}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <button
                                    className="btn-delete"
                                    onClick={() => deleteTask(task.id)}
                                >
                                    Delete
                                </button>
                            </div>
                            {task.dueDate && <p className="task-date">Due: {task.dueDate}</p>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTask;

