import React, { useState, useEffect, Fragment } from 'react';
import '../App.css';
import Dashboard from './dashboard.js';
import itemImage from "../placeholder_info/propic.png";
import { useNavigate } from 'react-router-dom';

function MyCart() {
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

                const response = await fetch('/api/auth/cart', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });


                if (response.ok) {
                    const data = await response.json();
                    setItems(data);
                    console.log(items);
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

    const handleSubmit = async () => {
        try {
            console.log(token);
            if (!token) {
                alert('You are not logged in.');
                window.location.href = '/login';
                return;
            }

            const response = await fetch(`/api/auth/cart`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(items),
            });

            console.log(response);

            if (response.ok) {
                const data = await response.json();
                console.log(data);
                alert('Order placed');
                window.location.href = '/products';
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

    const navigate = useNavigate();
    const handleItemClick = (itemID) => {
        navigate(`/products/${itemID}`);
    }

    return (
        <Fragment>
            <Dashboard />
            { items ? (
                <>
                    <div className='products'>
                        {items.map((item, index) => (
                            <div key={index} className='product_details' onClick={() => handleItemClick(item._id)}>
                                <center>
                                    <img src={item.pic} style={{width: "90%",}}/>
                                    <div>
                                        <div className='product_name' style={{fontSize: "3vh", color: "rgb(34, 6, 59",}}>{item.name}<br /></div>
                                        <div>Vendor: <span className='product_vendor'>{item.sellerID.firstName} {item.sellerID.lastName}<br /></span></div>
                                        <div>Price: <span className='product_price'>Rs. {item.price}<br /></span></div>
                                    </div>
                                </center>
                            </div>
                        ))}
                    </div>
                    <div>
                        <button className="buy_items" style={{ margin: "6vh", padding: "2vh", fontSize: "3vh", height: "8vh", width: "50%", }} onClick={handleSubmit}>Buy</button>
                    </div>
                </>
            ) : (
                <center><div className='messages'>No items in the cart!</div></center>
            )};
        </Fragment>
    );
}

export default MyCart;