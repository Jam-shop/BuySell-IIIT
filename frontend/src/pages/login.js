import React, { useState, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import axios from 'axios';
import ReCAPTCHA from 'react-google-recaptcha';


function Login () {
    const [captchaToken, setCaptchaToken] = useState('');
    const handleCaptcha = (token) => {
        setCaptchaToken(token);
    };

    const [showPassword, setShow] = useState(false);
    const togglePWVisibility = () => {
        setShow((prev) => !prev);
    };

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const navigate = useNavigate();
    const handleLogin = async () => {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, captchaToken })
        });
        const data = await response.json();
        console.log(data);

        if (data.token) {
            localStorage.setItem('token', data.token);
            console.log(localStorage.getItem('token'));
            alert('Login successful.');
            navigate('/profile');
        }
        else {
            alert('Login failed.');
        }
    };

    return (
        <Fragment>
            <center>
                <div className='login_main'>
                    <div className='heading1'>Log in</div>
                    <div className='login_details'>
                        <input name='email' type='text' placeholder='Email' value={formData.email} onChange={handleChange} /><br />
                        <input name='password' type={showPassword ? "text" : "password"} placeholder='Password' value={formData.password} onChange={handleChange} />
                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} onClick={togglePWVisibility} />
                    </div>
                    <ReCAPTCHA sitekey='6LdGLc0qAAAAABmhIyEfSmMxILNS-2-fQ0fDYOnb' onChange={handleCaptcha} />
                    <button className='major_button' onClick={() => handleLogin(formData.email, formData.password)}>Submit</button>
                </div>
            </center>
        </Fragment>
    )
};

export default Login;