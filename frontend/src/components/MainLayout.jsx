import React, { useState, useEffect } from 'react';
import { apibaseurl, callApi } from '../lib';
import Sidebar from './Sidebar';
import Roles from './Roles';
import Report from './Report';
import Dashboard from './Dashboard';
import TaskManager from './TaskManager';
import UserManager from './UserManager';
import MyProfile from './MyProfile';
import AdminUsers from './AdminUsers';
import ProgressBar from './ProgressBar';
import './MainLayout.css';

function getTokenInfo(token) {
    try {
        return JSON.parse(atob(token.split('.')[1])) || {};
    } catch {
        return {};
    }
}

const MainLayout = () => {
    const storedToken = localStorage.getItem("token") || "";
    const storedTokenInfo = storedToken ? getTokenInfo(storedToken) : {};
    const [activeMenu, setActiveMenu] = useState('dashboard');
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState(false);
    const [token] = useState(storedToken);
    const [isAdmin] = useState(Number(storedTokenInfo.role) === 3);
    const [userInfo, setUserInfo] = useState(storedTokenInfo);
    const [now, setNow] = useState(new Date());
    const [weather, setWeather] = useState({ label: "Weather", value: "Detecting" });

    function loadUinfo(res) {
        setIsProgress(false);
        if (res.code != 200)
            return;
        setFullname(res.fullname);
        setUserInfo(prev => ({ ...prev, ...res }));
    }

    function logout() {
        localStorage.clear();
        window.location.replace("/");
    }

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            logout();
        } else {
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, token);
        }
    }, []);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!navigator.geolocation) {
            const fallbackTimer = setTimeout(() => {
                setWeather({ label: "Weather", value: "Unavailable" });
            }, 0);
            return () => clearTimeout(fallbackTimer);
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current_weather=true`;
                fetch(url)
                    .then((res) => res.json())
                    .then((data) => {
                        const current = data?.current_weather;
                        if (!current) {
                            setWeather({ label: "Weather", value: "Ready" });
                            return;
                        }

                        setWeather({
                            label: `${Math.round(current.temperature)} deg C`,
                            value: `${Math.round(current.windspeed)} km/h wind`
                        });
                    })
                    .catch(() => setWeather({ label: "Weather", value: "Ready" }));
            },
            () => setWeather({ label: "Weather", value: "Enable location" }),
            { maximumAge: 600000, timeout: 5000 }
        );
    }, []);

    const renderContent = () => {
        switch (activeMenu || 'dashboard') {
            case 'report':
                return <Report token={token} />;
            case 'dashboard':
                return <Dashboard token={token} fullname={fullname} isAdmin={isAdmin} />;
            case 'taskmanager':
                return isAdmin ? <TaskManager token={token} /> : <Dashboard token={token} fullname={fullname} isAdmin={isAdmin} />;
            case 'usermanager':
                return <UserManager token={token} />;
            case 'myprofile':
                return <MyProfile token={token} userInfo={userInfo} fullname={fullname} isAdmin={isAdmin} />;
            case 'roles':
                return <Roles token={token} />;
            case 'adminusers':
                return <AdminUsers token={token} />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <div className="main-layout">
            {isProgress && <ProgressBar />}
            <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} isAdmin={isAdmin} />
            <div className="main-content">
                <header className="top-header">
                    <div className="header-left">
                        <h1 className="page-title">Micro Task Hub</h1>
                        <span className="page-subtitle">Professional task operations workspace</span>
                    </div>
                    <div className="header-center">
                        <div className="header-widget date-widget">
                            <span>Today</span>
                            <strong>{now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</strong>
                        </div>
                        <div className="header-widget time-widget">
                            <span>Local Time</span>
                            <strong>{now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</strong>
                        </div>
                        <div className="header-widget weather-widget">
                            <span>{weather.label}</span>
                            <strong>{weather.value}</strong>
                        </div>
                    </div>
                    <div className="header-right">
                        <div className="user-chip">
                            <img src="/user.png" alt="" />
                            <span className="user-name">{fullname || userInfo.username || "Member"}</span>
                        </div>
                        <button onClick={logout} className="logout-btn">Logout</button>
                    </div>
                </header>
                <main className="content-area">
                    {renderContent()}
                </main>
                <footer className="app-footer">
                    Copyright (c) 2500032160@SampathVarma. All rights reserved.
                </footer>
            </div>
        </div>
    );
};

export default MainLayout;
