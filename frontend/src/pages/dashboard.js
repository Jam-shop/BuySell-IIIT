import React, { useState } from 'react';
import { Fragment } from 'react';
import '../App.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightFromBracket } from '@fortawesome/free-solid-svg-icons';

function Dashboard () {
    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/';

        return;
    }
    return (
        <Fragment>
            <header>
                <nav className="navbar">
                    <div className="navbar-left">
                        <a href="/products" className="nav-link">Products</a>
                        <a href="/orders" className="nav-link">My Orders</a>
                        <a href="/delivery" className="nav-link">Delivery</a>
                    </div>
                    <div className='navbar-center'><div className='heading1'>Buy <span className='heading2'>and</span> Sell</div></div>
                    <div className="navbar-right">
                        <a href="/mycart" className="nav-link">My Cart</a>
                        <a href="/profile" className="nav-link">Profile</a>
                        <a href="/" className="nav-link"><FontAwesomeIcon icon={faRightFromBracket} style={{ fontSize: "3vh", }} onClick={handleLogout} /></a>
                    </div>
                </nav>
            </header>
        </Fragment>
    );
}

export default Dashboard;