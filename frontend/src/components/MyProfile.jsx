import React, { useEffect, useMemo, useState } from 'react';
import { FaEnvelope, FaIdBadge, FaPhone, FaShieldAlt, FaUserCheck } from 'react-icons/fa';
import { apibaseurl, callApi } from '../lib';
import './PageTemplate.css';

const roleLabel = (role) => {
    const roles = { 1: "User", 2: "Manager", 3: "Admin" };
    return roles[Number(role)] || role || "Member";
};

const MyProfile = ({ token, userInfo, fullname, isAdmin }) => {
    const [matchedUser, setMatchedUser] = useState(null);

    useEffect(() => {
        if (!token)
            return;

        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code !== 200)
                return;

            const users = res.users || [];
            const email = userInfo?.email || userInfo?.username || userInfo?.sub;
            const match = users.find(user =>
                String(user.email || '').toLowerCase() === String(email || '').toLowerCase() ||
                String(user.fullname || '').toLowerCase() === String(fullname || '').toLowerCase()
            );
            setMatchedUser(match || null);
        }, token);
    }, [token, userInfo, fullname]);

    const profile = useMemo(() => ({
        fullname: matchedUser?.fullname || fullname || userInfo?.fullname || "Workspace Member",
        email: matchedUser?.email || userInfo?.email || userInfo?.username || userInfo?.sub || "Signed in account",
        phone: matchedUser?.phone || userInfo?.phone || "Not added",
        role: matchedUser?.role || userInfo?.role || (isAdmin ? 3 : 1),
        status: matchedUser?.status || "Active"
    }), [matchedUser, fullname, userInfo, isAdmin]);

    const details = [
        { label: "Member ID", value: matchedUser?.id || userInfo?.id || "Session verified", icon: FaIdBadge },
        { label: "Email", value: profile.email, icon: FaEnvelope },
        { label: "Phone", value: profile.phone, icon: FaPhone },
        { label: "Role", value: roleLabel(profile.role), icon: FaShieldAlt },
        { label: "Status", value: profile.status, icon: FaUserCheck }
    ];

    return (
        <div className="page-container profile-page">
            <div className="profile-cover">
                <div className="profile-avatar">
                    <img src="/user.png" alt="Default profile" />
                </div>
                <div>
                    <span className="eyebrow">Login Member Details</span>
                    <h1>{profile.fullname}</h1>
                    <p>{roleLabel(profile.role)} account with verified application access.</p>
                </div>
                <span className="profile-badge">{profile.status}</span>
            </div>

            <div className="profile-grid">
                {details.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div className="card detail-card" key={item.label}>
                            <Icon />
                            <span>{item.label}</span>
                            <strong>{item.value}</strong>
                        </div>
                    );
                })}
            </div>

            <div className="card profile-panel">
                <div className="section-heading">
                    <h2>Account Snapshot</h2>
                    <span>Default image enabled</span>
                </div>
                <div className="summary-stack two-column">
                    <div><span>Login identity</span><strong>{profile.email}</strong></div>
                    <div><span>Access level</span><strong>{roleLabel(profile.role)}</strong></div>
                    <div><span>Profile image</span><strong>Default member avatar</strong></div>
                    <div><span>Security state</span><strong>Token session active</strong></div>
                </div>
            </div>
        </div>
    );
};

export default MyProfile;
