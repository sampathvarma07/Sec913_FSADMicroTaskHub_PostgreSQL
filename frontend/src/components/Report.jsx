import React, { useEffect, useMemo, useState } from 'react';
import { FaChartLine, FaClipboardCheck, FaExclamationTriangle } from 'react-icons/fa';
import { apibaseurl, callApi } from '../lib';
import './PageTemplate.css';

const Report = ({ token }) => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    useEffect(() => {
        if (!token)
            return;

        callApi("GET", apibaseurl + "/taskservice/tasks", null, null, (res) => {
            if (res.code === 200)
                setTasks(res.tasks || []);
        }, token);

        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200)
                setUsers(res.users || []);
        }, token);
    }, [token]);

    const report = useMemo(() => {
        const completed = tasks.filter(task => String(task.status || '').toLowerCase() === 'completed').length;
        const pending = tasks.filter(task => String(task.status || '').toLowerCase() === 'pending').length;
        const completion = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
        const open = Math.max(tasks.length - completed, 0);
        return { completed, pending, completion, open };
    }, [tasks]);

    return (
        <div className="page-container report-page">
            <div className="page-hero compact">
                <div>
                    <span className="eyebrow">Performance Intelligence</span>
                    <h1>Report</h1>
                    <p>Track completion, accountability, and operational load across the task workspace.</p>
                </div>
            </div>

            <div className="report-layout">
                <div className="card report-score">
                    <FaChartLine />
                    <span>Completion Rate</span>
                    <strong>{report.completion}%</strong>
                    <div className="progress-track">
                        <div style={{ width: `${report.completion}%` }} />
                    </div>
                </div>
                <div className="card report-score">
                    <FaClipboardCheck />
                    <span>Completed Tasks</span>
                    <strong>{report.completed}</strong>
                    <p>{tasks.length} total tasks tracked</p>
                </div>
                <div className="card report-score">
                    <FaExclamationTriangle />
                    <span>Open Work</span>
                    <strong>{report.open}</strong>
                    <p>{report.pending} pending items need attention</p>
                </div>
            </div>

            <div className="card report-table-card">
                <div className="section-heading">
                    <h2>Task Report</h2>
                    <span>{users.length} members</span>
                </div>
                {tasks.length === 0 ? (
                    <p>No report data available.</p>
                ) : (
                    <div className="responsive-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Description</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task.id || task.title}>
                                        <td>{task.title || task.task || "Untitled Task"}</td>
                                        <td>{task.description || task.desc || "-"}</td>
                                        <td>{task.dueDate || "-"}</td>
                                        <td><span className="status-pill">{task.status || "Pending"}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Report;
