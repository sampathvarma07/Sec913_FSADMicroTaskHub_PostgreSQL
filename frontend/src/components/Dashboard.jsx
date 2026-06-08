import React, { useEffect, useMemo, useState } from 'react';
import { FaCheckCircle, FaClock, FaLayerGroup, FaUsers } from 'react-icons/fa';
import { apibaseurl, callApi } from '../lib';
import './PageTemplate.css';

const jwtApi = {
    generate: apibaseurl + "/authservice/generatejwt",
    read: apibaseurl + "/authservice/readjwt"
};

const Dashboard = ({ token, fullname, isAdmin }) => {
    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [jwtForm, setJwtForm] = useState({
        value1: "",
        value2: "",
        value3: ""
    });
    const [generatedJwt, setGeneratedJwt] = useState("");
    const [tokenToRead, setTokenToRead] = useState("");
    const [decodedValues, setDecodedValues] = useState(null);
    const [wrongToken, setWrongToken] = useState("");
    const [wrongTokenResult, setWrongTokenResult] = useState(null);
    const [jwtMessage, setJwtMessage] = useState("");
    const [isJwtBusy, setIsJwtBusy] = useState(false);

    useEffect(() => {
        if (!token)
            return;

        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200)
                setUsers(res.users || []);
        }, token);

        callApi("GET", apibaseurl + "/taskservice/tasks", null, null, (res) => {
            if (res.code === 200)
                setTasks(res.tasks || []);
        }, token);
    }, [token]);

    const metrics = useMemo(() => {
        const completed = tasks.filter(task => String(task.status || '').toLowerCase() === 'completed').length;
        const inProgress = tasks.filter(task => String(task.status || '').toLowerCase().includes('progress')).length;
        const pending = tasks.filter(task => String(task.status || '').toLowerCase() === 'pending').length;

        return [
            { label: "Total Members", value: users.length, icon: FaUsers, tone: "blue" },
            { label: "Active Tasks", value: tasks.length, icon: FaLayerGroup, tone: "green" },
            { label: "Completed", value: completed, icon: FaCheckCircle, tone: "teal" },
            { label: "Pending", value: pending + inProgress, icon: FaClock, tone: "amber" }
        ];
    }, [users, tasks]);

    const recentTasks = tasks.slice(0, 5);

    function handleJwtInput(e) {
        const { name, value } = e.target;
        setJwtForm(prev => ({ ...prev, [name]: value }));
    }

    async function requestJson(url, options) {
        const response = await fetch(url, options);
        const text = await response.text();
        let data = text;

        try {
            data = text ? JSON.parse(text) : {};
        } catch {
            data = text || {};
        }

        return {
            ok: response.ok,
            status: response.status,
            data
        };
    }

    function pickJwt(data) {
        return data?.jwt || data?.token || data?.jwtToken || data?.accessToken || "";
    }

    async function generateJwtToken() {
        if (!jwtForm.value1.trim() || !jwtForm.value2.trim() || !jwtForm.value3.trim()) {
            setJwtMessage("Enter all three values before generating a token.");
            return;
        }

        setIsJwtBusy(true);
        setJwtMessage("");

        try {
            const result = await requestJson(jwtApi.generate, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(jwtForm)
            });

            const jwt = pickJwt(result.data);
            if (result.ok && jwt) {
                setGeneratedJwt(jwt);
                setTokenToRead(jwt);
                setJwtMessage("JWT token generated successfully.");
            } else {
                setJwtMessage(result.data?.message || "Token was not returned by the server.");
            }
        } catch (err) {
            setJwtMessage(err.message || "Unable to generate JWT token.");
        } finally {
            setIsJwtBusy(false);
        }
    }

    async function readJwtToken(tokenValue, resultHandler) {
        if (!tokenValue.trim()) {
            setJwtMessage("Enter a token before sending it to the server.");
            return;
        }

        setIsJwtBusy(true);
        setJwtMessage("");

        try {
            const result = await requestJson(jwtApi.read, {
                method: "GET",
                headers: { Token: tokenValue.trim() }
            });

            resultHandler(result);
        } catch (err) {
            resultHandler({
                ok: false,
                status: "Network error",
                data: err.message || "Unable to read JWT token."
            });
        } finally {
            setIsJwtBusy(false);
        }
    }

    function showDecodedValues(result) {
        if (result.ok) {
            setDecodedValues(result.data);
            setJwtMessage("Token values returned from server.");
            return;
        }

        setDecodedValues(null);
        setJwtMessage(result.data?.message || `Token read failed with status ${result.status}.`);
    }

    function analyseWrongToken(result) {
        setWrongTokenResult(result);
        setJwtMessage(result.ok ? "Server accepted the supplied token." : "Server rejected the supplied token.");
    }

    return (
        <div className="page-container dashboard-page">
            <div className="page-hero">
                <div>
                    <span className="eyebrow">Operational Overview</span>
                    <h1>Dashboard</h1>
                    <p>Welcome {fullname || "member"}. Monitor member activity, task health, and daily delivery flow from one focused workspace.</p>
                </div>
                <div className="hero-status">
                    <span>{isAdmin ? "Admin Console" : "Member Console"}</span>
                    <strong>Live Workspace</strong>
                </div>
            </div>

            <div className="metric-grid">
                {metrics.map((metric) => {
                    const Icon = metric.icon;
                    return (
                        <div className={`metric-card ${metric.tone}`} key={metric.label}>
                            <div className="metric-icon"><Icon /></div>
                            <span>{metric.label}</span>
                            <strong>{metric.value}</strong>
                        </div>
                    );
                })}
            </div>

            <div className="insight-grid">
                <div className="card wide-card">
                    <div className="section-heading">
                        <h2>Recent Task Movement</h2>
                        <span>{recentTasks.length} latest</span>
                    </div>
                    {recentTasks.length === 0 ? (
                        <p>No task activity is available yet.</p>
                    ) : (
                        <div className="activity-list">
                            {recentTasks.map((task) => (
                                <div className="activity-row" key={task.id || task.title}>
                                    <div>
                                        <strong>{task.title || task.task || "Untitled Task"}</strong>
                                        <span>{task.description || "No description added"}</span>
                                    </div>
                                    <em>{task.status || "Pending"}</em>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="card">
                    <div className="section-heading">
                        <h2>Executive Summary</h2>
                    </div>
                    <div className="summary-stack">
                        <div><span>System readiness</span><strong>Stable</strong></div>
                        <div><span>Members onboarded</span><strong>{users.length}</strong></div>
                        <div><span>Tasks tracked</span><strong>{tasks.length}</strong></div>
                        <div><span>Review cadence</span><strong>Daily</strong></div>
                    </div>
                </div>
            </div>

            <div className="card jwt-card">
                <div className="section-heading">
                    <h2>JWT Token Test</h2>
                    <span>{isJwtBusy ? "Working" : "Ready"}</span>
                </div>

                <div className="jwt-grid">
                    <div className="jwt-panel">
                        <h3>Generate Token</h3>
                        <input
                            type="text"
                            name="value1"
                            value={jwtForm.value1}
                            onChange={handleJwtInput}
                            placeholder="Enter first value"
                            className="form-control"
                        />
                        <input
                            type="text"
                            name="value2"
                            value={jwtForm.value2}
                            onChange={handleJwtInput}
                            placeholder="Enter second value"
                            className="form-control"
                        />
                        <input
                            type="text"
                            name="value3"
                            value={jwtForm.value3}
                            onChange={handleJwtInput}
                            placeholder="Enter third value"
                            className="form-control"
                        />
                        <button className="action-button" disabled={isJwtBusy} onClick={generateJwtToken}>
                            Generate JWT
                        </button>
                    </div>

                    <div className="jwt-panel">
                        <h3>Read Token</h3>
                        <textarea
                            value={tokenToRead}
                            onChange={(e) => setTokenToRead(e.target.value)}
                            placeholder="Paste JWT token"
                            className="form-control token-box"
                        />
                        <button className="action-button secondary" disabled={isJwtBusy} onClick={() => readJwtToken(tokenToRead, showDecodedValues)}>
                            Send Token
                        </button>
                    </div>

                    <div className="jwt-panel">
                        <h3>Wrong Token Analysis</h3>
                        <textarea
                            value={wrongToken}
                            onChange={(e) => setWrongToken(e.target.value)}
                            placeholder="Paste wrong JWT token"
                            className="form-control token-box"
                        />
                        <button className="action-button danger" disabled={isJwtBusy} onClick={() => readJwtToken(wrongToken, analyseWrongToken)}>
                            Analyse Result
                        </button>
                    </div>
                </div>

                {jwtMessage && <div className="jwt-message">{jwtMessage}</div>}

                {generatedJwt && (
                    <div className="token-output">
                        <strong>JWT Token</strong>
                        <code>{generatedJwt}</code>
                    </div>
                )}

                {decodedValues && (
                    <div className="token-output">
                        <strong>Three Values From Server</strong>
                        <pre>{JSON.stringify(decodedValues, null, 2)}</pre>
                    </div>
                )}

                {wrongTokenResult && (
                    <div className="token-output">
                        <strong>Wrong Token Result</strong>
                        <pre>{JSON.stringify(wrongTokenResult, null, 2)}</pre>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
