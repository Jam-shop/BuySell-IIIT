import React, { useState, useEffect, Fragment } from 'react';
import '../App.css';
import Dashboard from './dashboard.js';
import itemImage from "../placeholder_info/propic.png";
import { useParams } from 'react-router-dom';


function Item() {
    const [itemDetails, setItemDetails] = useState(null);
    const [sale, setSale] = useState(0);
    const token = localStorage.getItem('token');
    const { itemID } = useParams();

    useEffect(() => {
        const fetchItems = async () => {
            try {
                console.log(token);
                if (!token) {
                    alert('You are not logged in.');
                    window.location.href = '/login';
                    return;
                }

                const response = await fetch(`/api/auth/products/${itemID}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log(response);

                if (response.ok) {
                    const data = await response.json();
                    setItemDetails(data.item_details);
                    setSale(data.sale_availability);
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
    }, [itemID]);

    if (!itemDetails) {
        return (<div>Loading...</div>);
    }

    const handleSubmit = async () => {
        try {
            console.log(token);
            if (!token) {
                alert('You are not logged in.');
                window.location.href = '/login';
                return;
            }

            const response = await fetch(`/api/auth/products/${itemID}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ itemID }),
            });

            console.log(response);

            if (response.ok) {
                const data = await response.json();
                console.log(data);
                alert('Item added to the cart');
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
    
    return (
        <Fragment>
            <Dashboard />
            <div className="show_item">
                <center className="heading1" style={{ marginBottom: "6vh", marginLeft: "5vh", }}>
                    { itemDetails.name }
                </center>
                <div style={{ display: "flex", gap: "3vw", width: "100%", marginLeft: "5vw"}}>
                    <img src={itemImage} className="item_picture" style={{ width: "30%", height: "100%"}} />
                    <div>
                        <div className='item_details'>Price: <span>Rs. { itemDetails.price }</span></div>
                        <div className='item_details'><span>{ itemDetails.description }</span></div><br /><br />
                        <div className='item_details'>Get to know the Seller better!
                            <div className='seller_details'>Name: <span>{ itemDetails.sellerID.firstName } { itemDetails.sellerID.lastName }</span></div>
                            <div className='seller_details'>Email ID: <span>{ itemDetails.sellerID.email }</span></div>
                            <div className='seller_details'>Contact Number: <span>{ itemDetails.sellerID.contactNumber }</span></div>
                        </div>
                        
                        {sale === 0 ? (
                            <center><button className="add_to_cart" style={{ margin: "6vh", padding: "2vh", fontSize: "3vh", height: "8vh", width: "50%", }} onClick={handleSubmit}>Add to Cart</button></center>
                        ) : (
                            <div></div>
                        )}
                    </div>
                </div>

            </div>
        </Fragment>
    );
}

export default Item;