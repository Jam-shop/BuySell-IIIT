import React, { useState, useEffect, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Dashboard from './dashboard.js';

function Products() {
    const [items, setItems] = useState([]);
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

                const response = await fetch('/api/auth/delivery', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });


                if (response.ok) {
                    const data = await response.json();
                    setItems(data);
                    console.log(data);
                }
                else {
                    console.log(response);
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

    const [otp, setotp] = useState(null);
    const [showPopup, setShowPopup] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const togglePopup = (item = null) => {
        setShowPopup(!showPopup);
        if (item !== null) {
            setSelectedItem(item);
        }
    };

    const handleChange = (e) => {
        setotp(e.target.value)
    };

    const handleSubmit = async () => {
        console.log("OTP:", otp);
        console.log("item otp:", selectedItem?.otp);
        if (otp === selectedItem?.otp) {
            try {
                console.log(token);
                if (!token) {
                    alert('You are not logged in.');
                    window.location.href = '/login';
                    return;
                }

                const response = await fetch('/api/auth/delivery', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ id: selectedItem._id, otp: otp }),
                });

                if (response.ok) {
                    const data = await response.json();
                    console.log(data);
                    alert('Hope you received your product :D');
                    window.location.href = '/delivery';
                }
                else {
                    console.log(response);
                    return;
                }
            }
            catch (err) {
                console.error('Error: ', err);
            }
        }
        else {
            alert("Wrong OTP!");
        }
    }

    return (
        <Fragment>
            { items ? (
                <>
                    <div className='products'>
                        {items.map((item, index) => (
                            <div key={index} className='product_details'>
                                <center>
                                    <img src={item.pic} style={{width: "90%",}} onClick={() => handleItemClick(item.itemID._id)} />
                                    <div>
                                        <div className='product_name' style={{fontSize: "3vh", color: "rgb(34, 6, 59",}}>{item.itemID.name}<br /></div>
                                        <div>Buyer: <span className='product_vendor'>{item.buyerID.firstName} {item.buyerID.lastName}<br /></span></div>
                                        <div>Price: <span className='product_price'>Rs. {item.itemID.price}<br /></span></div>
                                        <button className='close_transaction' onClick={() => togglePopup(item)}>Close transaction</button>
                                    </div>
                                </center>
                            </div>
                        ))}
                        {showPopup && (
                            <Fragment>
                                <div className='overlay' onClick={togglePopup}></div>
                                <div className='otp_popup'>
                                    <p>Enter the OTP:</p><br />
                                    <input  style={{width: "100px", fontSize: "20px"}} onChange={handleChange} /><br />
                                    <button className='close_transaction' style={{marginTop: "0"}} onClick={handleSubmit}>Submit</button>
                                </div>
                            </Fragment>
                        )}
                    </div>
                </>
            ) : (
                <center><div className='messages'>No items to be delivered as of now!</div></center>
            )};
        </Fragment>
    );
}

function Delivery() {
    return (
        <Fragment>
            <Dashboard />
            <Products /> 
        </Fragment>
    );
}

export default Delivery;