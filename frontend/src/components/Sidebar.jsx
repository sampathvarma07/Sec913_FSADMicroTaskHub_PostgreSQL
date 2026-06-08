import React from 'react';
import { FaChartBar, FaTachometerAlt, FaTasks, FaUsers, FaUser, FaShieldAlt, FaUserTie } from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ activeMenu, setActiveMenu, isAdmin }) => {
    const menuItems = [
        { id: 'report', label: 'Report', icon: FaChartBar },
        { id: 'dashboard', label: 'Dashboard', icon: FaTachometerAlt },
        ...(isAdmin ? [{ id: 'taskmanager', label: 'Task Manager', icon: FaTasks }] : []),
        { id: 'usermanager', label: 'User Manager', icon: FaUsers },
        { id: 'myprofile', label: 'My Profile', icon: FaUser },
        { id: 'roles', label: 'Roles', icon: FaShieldAlt },
        { id: 'adminusers', label: 'Admin Users', icon: FaUserTie },
    ];

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="logo-container">
                    <img src="/logo.png" alt="Logo" className="logo" />
                </div>
            </div>
            <nav className="sidebar-nav">
                {menuItems.map((item) => {
                    const IconComponent = item.icon;
                    return (
                        <button
                            key={item.id}
                            className={`nav-item ${activeMenu === item.id ? 'active' : ''}`}
                            onClick={() => setActiveMenu(item.id)}
                            title={item.label}
                        >
                            <IconComponent className="nav-icon" />
                            <span className="nav-label">{item.label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};

export default Sidebar;
