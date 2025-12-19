import React, { useState, Fragment, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import '../App.css';
import Dashboard from './dashboard.js';
import propic from '../placeholder_info/propic.png';

function Pending() {
    const [items, setItems] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchItems = async () => {
            try {
                console.log(token);
                if (!token) {
                    alert('You are not logged in.');
                    window.location.href = '/login';
                    return;
                }

                const response = await fetch('/api/auth/orders/pending', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log(response);

                if (response.ok) {
                    const data = await response.json();
                    setItems(data);
                    console.log(data);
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

        fetchItems();
    }, []);

    const navigate = useNavigate();
    const handleItemClick = (itemID) => {
        navigate(`/products/${itemID}`);
    }

    const [showPopup, setShowPopup] = useState(false);
    const [otp, setotp] = useState('');
    const togglePopup = (index) => {
        setShowPopup(!showPopup);
        if (!showPopup) {
            setotp(items[index].otp);
        }
    }

    return (
        <Fragment>
            <div className='products'>
                { items ? (
                <>
                    {items.map((item, index) => (
                        <center>
                        <div key={index} className='product_details' onClick={() => handleItemClick(item.itemID._id)}>
                                <img src={propic} style={{width: "90%",}}/>
                                <div>
                                    <div className='product_name' style={{fontSize: "3vh", color: "rgb(34, 6, 59",}}>{item.itemID.name}<br /></div>
                                    <div>Seller: <span className='product_vendor'>{item.sellerID.firstName} {item.sellerID.lastName}<br /></span></div>
                                    <div>Price: <span className='product_price'>Rs. {item.itemID.price}<br /></span></div>
                                </div>
                        </div>
                        <button className='view_otp' onClick={() => togglePopup(index)}>View OTP</button>
                        </center>
                    ))}

                    {showPopup && (
                        <Fragment>
                            <div className='overlay' onClick={() => setShowPopup(false)}></div>
                            <div className='otp_popup'>
                                <p>Here's the OTP:</p>
                                <p>{ otp }</p>
                                <button className='close_transaction' style={{marginTop: "0"}} onClick={() => setShowPopup(false)}>Close</button>
                            </div>
                        </Fragment>
                    )}
                </>
                ) : (
                    <center><div className='messages'>No pending orders to be collected as of now!</div></center>
                )}

            </div>
        </Fragment>
    )
}

function OrderHist() {
    const [items, setItems] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchItems = async () => {
            try {
                console.log(token);
                if (!token) {
                    alert('You are not logged in.');
                    window.location.href = '/login';
                    return;
                }

                const response = await fetch('/api/auth/orders/history', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log(response);

                if (response.ok) {
                    const data = await response.json();
                    setItems(data);
                    console.log(data);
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

        fetchItems();
    }, []);

    const navigate = useNavigate();
    const handleItemClick = (itemID) => {
        navigate(`/products/${itemID}`);
    }

    return (
        <Fragment>
            <div className='products'>
                { items ? (
                    <>
                    {items.map((item, index) => (
                        <div key={index} className='product_details' onClick={() => handleItemClick(item._id)}>
                            <center>
                                <img src={item.pic} style={{width: "90%",}}/>
                                <div>
                                    <div className='product_name' style={{fontSize: "3vh", color: "rgb(34, 6, 59",}}>{item.itemID.name}<br /></div>
                                    <div>Seller: <span className='product_vendor'>{item.sellerID.firstName} {item.sellerID.lastName}<br /></span></div>
                                    <div>Price: <span className='product_price'>Rs. {item.itemID.price}<br /></span></div>
                                </div>
                            </center>
                        </div>
                    ))}
                    </>
                ) : (
                    <center><div className='messages'>No items have been bought yet!</div></center>
                )}
            </div>
        </Fragment>
    );
}

function SalesHist() {
    const [items, setItems] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchItems = async () => {
            try {
                console.log(token);
                if (!token) {
                    alert('You are not logged in.');
                    window.location.href = '/login';
                    return;
                }

                const response = await fetch('/api/auth/orders/sales', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log(response);

                if (response.ok) {
                    const data = await response.json();
                    setItems(data);
                    console.log(data);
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

        fetchItems();
    }, []);

    const navigate = useNavigate();
    const handleItemClick = (itemID) => {
        navigate(`/products/${itemID}`);
    }

    return (
        <Fragment>
            <div className='products'>
                { items ? (
                    <>
                        {items.map((item, index) => (
                            <div key={index} className='product_details' onClick={() => handleItemClick(item._id)}>
                                <center>
                                    <img src={item.pic} style={{width: "90%",}}/>
                                    <div>
                                        <div className='product_name'>{item.itemID.name}<br /></div>
                                        <div>Buyer: <span className='product_vendor'>{item.buyerID.firstName} {item.buyerID.lastName}<br /></span></div>
                                        <div>Price: <span className='product_price'>Rs. {item.itemID.price}<br /></span></div>
                                    </div>
                                </center>
                            </div>
                        ))}
                    </>
                ) : (
                    <center><div className='messages'>No items sold yet!</div></center>
                )}
            </div>
        </Fragment>
    )
}

function Orders() {
    const [activeTab, setactiveTab] = useState("Pending");

    return (
        <Fragment>
            <Dashboard />
            <center>
                <div className='orders_page_options'>
                    <button className={activeTab ===  "Pending" ? 'activeButton' : 'inactiveButton'} onClick={() => setactiveTab("Pending")}>Pending</button>
                    <button className={activeTab ===  "OrderHist" ? 'activeButton' : 'inactiveButton'} onClick={() => setactiveTab("OrderHist")}>Orders History</button>
                    <button className={activeTab ===  "SalesHist" ? 'activeButton' : 'inactiveButton'} onClick={() => setactiveTab("SalesHist")}>Sales History</button>
                </div>
            </center>
            <div className='tbd'>
                {activeTab === "Pending" && <Pending />}
                {activeTab === "OrderHist" && <OrderHist />}
                {activeTab === "SalesHist" && <SalesHist />}
            </div>
        </Fragment>
    );
}

export default Orders;