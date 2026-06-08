import React, { useState, useEffect } from 'react';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import './Roles.css';

const Roles = ({ token }) => {
    const [isProgress, setIsProgress] = useState(false);
    const [roleInput, setRoleInput] = useState("");
    const [menuInput, setMenuInput] = useState("");
    const [roles, setRoles] = useState([]);
    const [menus, setMenus] = useState([]);
    const [selectedRole, setSelectedRole] = useState("");
    const [selectedMenus, setSelectedMenus] = useState([]);
    const [mappingSuccess, setMappingSuccess] = useState('');
    const [nextRoleId, setNextRoleId] = useState(1);
    const [nextMenuId, setNextMenuId] = useState(1);

    useEffect(() => {
        if (token) {
            loadRoles(token);
            loadMenus(token);
        }
    }, [token]);

    const loadRoles = (token) => {
        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if (res.code === 200) {
                setRoles(res.roles || []);
                if (res.roles && res.roles.length > 0) {
                    const maxRole = Math.max(...res.roles.map(r => r.role));
                    setNextRoleId(maxRole + 1);
                }
            }
        }, token);
    };

    const loadMenus = (token) => {
        callApi("GET", apibaseurl + "/authservice/menus", null, null, (res) => {
            if (res.code === 200) {
                setMenus(res.menus || []);
                if (res.menus && res.menus.length > 0) {
                    const maxMenu = Math.max(...res.menus.map(m => m.mid));
                    setNextMenuId(maxMenu + 1);
                }
            }
        }, token);
    };

    const addRole = () => {
        if (roleInput.trim()) {
            setIsProgress(true);
            const roleData = {
                role: nextRoleId,
                rolename: roleInput.trim()
            };
            callApi("POST", apibaseurl + "/authservice/roles", roleData, null, (res) => {
                setIsProgress(false);
                if (res.code === 200) {
                    setRoleInput("");
                    setNextRoleId(nextRoleId + 1);
                    loadRoles(token);
                } else {
                    alert(res.message || "Failed to add role");
                }
            }, token);
        }
    };

    const addMenu = () => {
        if (menuInput.trim()) {
            setIsProgress(true);
            const menuData = {
                mid: nextMenuId,
                menu: menuInput.trim(),
                icon: "dashboard.png"
            };
            callApi("POST", apibaseurl + "/authservice/menus", menuData, null, (res) => {
                setIsProgress(false);
                if (res.code === 200) {
                    setMenuInput("");
                    setNextMenuId(nextMenuId + 1);
                    loadMenus(token);
                } else {
                    alert(res.message || "Failed to add menu");
                }
            }, token);
        }
    };

    const toggleMenuSelection = (menu) => {
        setSelectedMenus(prev =>
            prev.some(m => m.mid === menu.mid)
                ? prev.filter(m => m.mid !== menu.mid)
                : [...prev, menu]
        );
    };

    const mapMenusToRole = () => {
        if (selectedRole && selectedMenus.length > 0) {
            setIsProgress(true);
            const mappingData = {
                role: parseInt(selectedRole),
                mids: selectedMenus.map(menu => menu.mid)
            };
            callApi("POST", apibaseurl + "/authservice/rolesmapping", mappingData, null, (res) => {
                setIsProgress(false);
                if (res.code === 200) {
                    const selectedRoleObj = roles.find(r => r.role == selectedRole);
                    const roleName = selectedRoleObj ? selectedRoleObj.rolename : selectedRole;
                    setMappingSuccess(`Successfully mapped ${selectedMenus.length} menu(s) to role "${roleName}"`);
                    setSelectedRole('');
                    setSelectedMenus([]);
                    setTimeout(() => setMappingSuccess(''), 3000);
                } else {
                    alert(res.message || "Failed to save role mapping");
                }
            }, token);
        }
    };

    return (
        <div className="roles-container">
            {isProgress && <ProgressBar />}
            {mappingSuccess && <div className="success-message">{mappingSuccess}</div>}

            {/* Roles Section */}
            <div className="roles-section">
                <h2 className="section-title">Roles</h2>
                <div className="input-group">
                    <input
                        type="text"
                        placeholder="Enter role name"
                        value={roleInput}
                        onChange={(e) => setRoleInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addRole()}
                        className="input-field"
                    />
                    <button onClick={addRole} className="btn btn-primary">ADD ROLE</button>
                </div>
                <div className="badges-container">
                    {roles.map((role) => (
                        <span key={role.role} className="badge badge-info">
                            ✓ {role.rolename}
                        </span>
                    ))}
                </div>
            </div>

            {/* Menu Section */}
            <div className="menu-section">
                <h2 className="section-title">Menu</h2>
                <div className="input-group">
                    <input
                        type="text"
                        placeholder="Enter menu name"
                        value={menuInput}
                        onChange={(e) => setMenuInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addMenu()}
                        className="input-field"
                    />
                    <button onClick={addMenu} className="btn btn-secondary">ADD</button>
                </div>
                <div className="badges-container">
                    {menus.map((menu) => (
                        <span key={menu.mid} className="badge badge-success">
                            ✓ {menu.menu}
                        </span>
                    ))}
                </div>
            </div>

            {/* Map Menu with Roles Section */}
            <div className="mapping-section">
                <h2 className="section-title">Map Menu with Roles</h2>
                <div className="mapping-content">
                    <div className="form-group">
                        <label className="form-label">Select Role</label>
                        <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="select-field"
                        >
                            <option value="">-- Select a Role --</option>
                            {roles.map((role) => (
                                <option key={role.role} value={role.role}>
                                    {role.rolename}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Select Menus</label>
                        <div className="menus-selection">
                            {menus.map((menu) => (
                                <label key={menu.mid} className="checkbox-item">
                                    <input
                                        type="checkbox"
                                        checked={selectedMenus.some(m => m.mid === menu.mid)}
                                        onChange={() => toggleMenuSelection(menu)}
                                    />
                                    <span>{menu.menu}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <button onClick={mapMenusToRole} className="btn btn-success">
                        Map Menus to Role
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Roles;
