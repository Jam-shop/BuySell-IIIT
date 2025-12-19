import React, { useEffect, useState } from 'react';
import { Fragment } from 'react';
import '../App.css';
import Dashboard from './dashboard.js';
import axios from 'axios';

function Profile() {
    //fetching data
    const [user, setUser] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const  fetchUserDetails = async () => {
            try {
                console.log(token);
                if (!token) {
                    alert('You are not logged in.');
                    window.location.href = '/login';
                    return;
                }
                console.log("dum hain toh print hoke dikha", token);
                const response = await fetch('/api/auth/profile', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setUser(data);
                    console.log("you are not supposed to be empty my bhai", user);
                }
                else {
                    alert('Log in again');
                    window.location.href = '/login';
                    return;
                }
            }

            catch (err) {
                console.error('Error: ', err);
            }
        };

        fetchUserDetails();
    }, []);

    //editing
    const [isEditing, setIsEditing] = useState(false);

    const handleChange = (e) => {
        setUser({...user, [e.target.name]: e.target.value});
    };

    const toggleEdit = () => {
        if (isEditing === true) {
            handleEdits();
        }
        setIsEditing(!isEditing);
    };

    //save edits
    const handleEdits = async () => {
        try {
            console.log(token);
            if (!token) {
                alert('You are not logged in.');
                window.location.href = '/login';
                return;
            }

            const response = await fetch('/api/auth/profile', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(user),
            });

            if (response.ok) {
                const data = await response.json();
                alert(data.message);
            }
            else {
                alert('Log in again');
                window.location.href = '/login';
                return;
            }
        }
        catch(err){
            console.error(err.response?.data || err.message);
            alert(err.response?.data?.data || "Registration failed");
        }
    };

    const formatDateForInput = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return (
        <Fragment>
            <Dashboard />
            <div className='profile_page'>
                <div className='heading1' style={{ marginBottom: "3vh", }}>
                    My Profile
                </div>
                { user ? (
                    <>
                        <div className='profile_details'>
                            <label>First Name: </label><span>{user.firstName}</span>
                        </div>
                        <div className='profile_details'>
                            <label>Last Name: </label><span>{user.lastName}</span>
                        </div>
                        <div className='profile_details'>
                            <label>Email ID: </label><span>{user.email}</span>
                        </div>
                        <div className='profile_details'>
                            <label>Phone number: </label>
                            {isEditing ? (
                                <input type='text' name='contactNumber' placeholder={user.contactNumber} value={user.contactNumber} onChange={handleChange} />
                            ) : (<span>{user.contactNumber}</span>)}
                        </div>
                        <div className='profile_details'>
                            <label>Date of Birth: </label>
                            {isEditing ? (
                                <input type='date' name='dob' placeholder={user.dob} value={formatDateForInput(user.dob)} onChange={handleChange} />
                            ) : (<span>{user.dob.split('T')[0]}</span>)}
                        </div>
                        
                        <button className='edit_save_button' onClick={toggleEdit} style={{height: "5vh", width: "15vw"}}>{isEditing ? "Save" : "Edit"}</button><br />
                        <center><a href='/additems'><button className='major_button' style={{ marginTop: "3%", }}>Add items</button></a></center>
                    </>
                    ) : (
                        <center><div className='messages'>Loading details</div></center>
                    )
                }
            </div>
        </Fragment>
    );
}

export default Profile;
