import React, { useState, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import axios from 'axios';

function Signup () {
    const [showPassword, setShow] = useState(false);
    const togglePWVisibility = () => {
        setShow((prev) => !prev);
    };

    const [dateInputType, setInputType] = useState("text");

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        dob: '',
        contactNumber: '',
        password: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const navigate = useNavigate();
    const handleSubmit = async() => {
        try {
            // if (formData.email !== )
            const response = await axios.post('/api/auth/register', {...formData});
            alert(response.data.message);
            navigate('/login');
        }
        catch(error){
            console.error(error.response?.data || error.message);
            alert(error.response?.data?.data || "Registration failed");
        }
    };

    return (
        <Fragment>
            <center>
                <div className='signup_main'>
                    <div className='heading1'>Sign up</div>
                    <div className='signup_details'>
                        <input name='firstName' type="text" placeholder='First Name' value={formData.firstName} onChange={handleChange} />
                        <input name='lastName' type="text" placeholder='Last Name' onChange={handleChange} value={formData.lastName} /><br />
                        <input name='email' type="email" placeholder='Email' onChange={handleChange} value={formData.email} /><br />
                        <input name='dob' type={dateInputType} placeholder='Date of Birth' onFocus={() => setInputType("date")} onBlur={(e) => !e.target.value ? setInputType("text") : setInputType("date")} onChange={handleChange} value={formData.dob} /><br />
                        <input name='contactNumber' type="text" placeholder='Contact Number' onChange={handleChange} value={formData.contactNumber} /><br />
                        <input name='password' type={showPassword ? "text" : "password"} placeholder='Set a password' onChange={handleChange} value={formData.password} />
                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} onClick={togglePWVisibility} />
                    </div>
                    <button className='major_button' onClick={handleSubmit}>Create account</button>
                </div>
            </center>
        </Fragment>
    )
};

export default Signup;