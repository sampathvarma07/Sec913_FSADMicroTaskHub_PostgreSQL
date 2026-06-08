import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [roles, setRoles] = useState([]);
    const [menus, setMenus] = useState([]);
    const [roleInput, setRoleInput] = useState("");
    const [menuInput, setMenuInput] = useState("");
    const [selectedRole, setSelectedRole] = useState("");
    const [selectedMenus, setSelectedMenus] = useState([]);
    const [mappingSuccess, setMappingSuccess] = useState('');
    const [nextRoleId, setNextRoleId] = useState(1);
    const [nextMenuId, setNextMenuId] = useState(1);

    useEffect(()=>{
        const token = localStorage.getItem("token");
        if(!token)
            logout();
        else{
            setToken(token);
            setIsProgress(true);
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, token);
            loadRoles(token);
            loadMenus(token);
        }
    }, []);

    function loadUinfo(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setMenuList(res.menulist);
    }

    function loadRoles(token) {
        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if(res.code === 200) {
                setRoles(res.roles || []);
                // Set next ID based on highest existing ID
                if(res.roles && res.roles.length > 0) {
                    const maxRole = Math.max(...res.roles.map(r => r.role));
                    setNextRoleId(maxRole + 1);
                }
            }
        }, token);
    }

    function loadMenus(token) {
        callApi("GET", apibaseurl + "/authservice/menus", null, null, (res) => {
            if(res.code === 200) {
                setMenus(res.menus || []);
                // Set next ID based on highest existing ID
                if(res.menus && res.menus.length > 0) {
                    const maxMenu = Math.max(...res.menus.map(m => m.mid));
                    setNextMenuId(maxMenu + 1);
                }
            }
        }, token);
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    const addRole = () => {
        if(roleInput.trim()) {
            setIsProgress(true);
            const roleData = {
                role: nextRoleId,
                rolename: roleInput.trim()
            };
            callApi("POST", apibaseurl + "/authservice/roles", roleData, null, (res) => {
                setIsProgress(false);
                if(res.code === 200) {
                    setRoleInput("");
                    setNextRoleId(nextRoleId + 1);
                    loadRoles(token); // Reload roles after adding
                } else {
                    alert(res.message || "Failed to add role");
                }
            }, token);
        }
    };

    const addMenu = () => {
        if(menuInput.trim()) {
            setIsProgress(true);
            const menuData = {
                mid: nextMenuId,
                menu: menuInput.trim(),
                icon: "dashboard.png" // Default icon
            };
            callApi("POST", apibaseurl + "/authservice/menus", menuData, null, (res) => {
                setIsProgress(false);
                if(res.code === 200) {
                    setMenuInput("");
                    setNextMenuId(nextMenuId + 1);
                    loadMenus(token); // Reload menus after adding
                } else {
                    alert(res.message || "Failed to add menu");
                }
            }, token);
        }
    };

    const toggleMenuSelection = (menu) => {
        setSelectedMenus(prev => 
            prev.includes(menu) 
                ? prev.filter(m => m !== menu)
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
                if(res.code === 200) {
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
        <div className='home'>
            <div className='home-header'>
                <div className='header-left'>
                    <img src="/logo.png" alt='Logo' className='logo' />
                </div>
                <div className='header-right'>
                    <span className='username'>{fullname}</span>
                    <img src="/shutdown.png" alt='Logout' className='logout-btn' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-container'>
                <div className='home-sidebar'>
                    <ul className='menu-list'>
                        {menuList.map((m, idx)=>(
                            <li key={idx} className='menu-item'>
                                <img src={imgurl + m.icon} alt={m.menu} className='menu-icon' />
                                <span>{m.menu}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>
                    {/* Roles Section */}
                    <div className='dashboard-section'>
                        <h3 className='section-title'>Roles</h3>
                        <div className='section-content'>
                            <div className='input-control-group'>
                                <input 
                                    type='text' 
                                    placeholder='Enter role name'
                                    value={roleInput}
                                    onChange={(e) => setRoleInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && addRole()}
                                    className='dashboard-input'
                                />
                                <button className='btn btn-primary' onClick={addRole}>Add Role</button>
                            </div>
                            <div className='roles-list'>
                                {roles.map((role, idx) => (
                                    <div key={idx} className='role-badge'>{role.rolename}</div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Menu Section */}
                    <div className='dashboard-section'>
                        <h3 className='section-title'>Menu</h3>
                        <div className='section-content'>
                            <div className='input-control-group'>
                                <input 
                                    type='text' 
                                    placeholder='Enter menu name'
                                    value={menuInput}
                                    onChange={(e) => setMenuInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && addMenu()}
                                    className='dashboard-input'
                                />
                                <button className='btn btn-secondary' onClick={addMenu}>Add</button>
                            </div>
                            <div className='menus-list'>
                                {menus.map((menu, idx) => (
                                    <div key={idx} className='menu-badge'>{menu.menu}</div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Map Menu with Roles Section */}
                    <div className='dashboard-section'>
                        <h3 className='section-title'>Map Menu with Roles</h3>
                        <div className='section-content'>
                            <div className='role-selector-group'>
                                <label>Select Role</label>
                                <select 
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value)}
                                    className='dashboard-select'
                                >
                                    <option value=''>-- Select a Role --</option>
                                    {roles.map((role, idx) => (
                                        <option key={idx} value={role.role}>{role.rolename}</option>
                                    ))}
                                </select>
                            </div>
                            <div className='menus-checkbox-group'>
                                {menus.length === 0 ? (
                                    <p className='empty-message'>No menus available</p>
                                ) : (
                                    <>
                                        <div className='selection-indicator'>
                                            {selectedMenus.length > 0 && (
                                                <span className='selected-count'>
                                                    {selectedMenus.length} menu{selectedMenus.length !== 1 ? 's' : ''} selected
                                                </span>
                                            )}
                                        </div>
                                        {menus.map((menu, idx) => (
                                            <label key={idx} className='checkbox-item'>
                                                <input 
                                                    type='checkbox'
                                                    checked={selectedMenus.some(selected => selected.mid === menu.mid)}
                                                    onChange={() => toggleMenuSelection(menu)}
                                                />
                                                <span>{menu.menu}</span>
                                            </label>
                                        ))}
                                    </>
                                )}
                            </div>
                            <button className='btn btn-primary btn-add' disabled={!selectedRole || selectedMenus.length === 0} onClick={mapMenusToRole}>
                                Add
                            </button>
                            {mappingSuccess && (
                                <div className='success-message'>
                                    {mappingSuccess}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
