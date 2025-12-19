import { useState, Fragment } from "react";
import '../App.css';
import Dashboard from './dashboard.js';
// import itemImage from "../placeholder_info/propic.png";



function CategorySelector({ onCategoryChange }) {
    const categories = ["Food/Snacks", "Electronics", "Clothes", "Cosmetics", "Home supplies", "Books", "Tickets/Coupons", "Room Decor", "Others"];
    const [selectedCategories, setSelectedCategories] = useState([]);

    const toggleCategory = (category) => {
        setSelectedCategories((prevCategories) => {
            const updatedCategories = prevCategories.includes(category)
                ? prevCategories.filter((item) => item !== category)
                : [...prevCategories, category];

            setTimeout(() => onCategoryChange(updatedCategories), 0); // Update parent state
            return updatedCategories;
        });
    };

    return (
        <div className="filters">
            <p>Select the applicable categories:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {categories.map((category) => (
                    <button
                        key={category}
                        className={selectedCategories.includes(category)
                            ? "filter_button_checked"
                            : "filter_button_unchecked"}
                        onClick={() => toggleCategory(category)}
                    >
                        {category}
                    </button>
                ))}
            </div>
        </div>
    );
}


function AddItems() {

    const [itemDetails, setItemDetails] = useState({
        name: '',
        price: '',
        description: '',
        category: [],
    });

    const handleCategoryChange = (updatedCategories) => {
        setItemDetails((prev) => ({
            ...prev,
            category: updatedCategories
        }));
    };


    const handleChange = (e) => {
        setItemDetails({ ...itemDetails, [e.target.name]: e.target.value });
    };

    // console.log(itemDetails);


    const token = localStorage.getItem('token');
    const handleSubmit = async () => {
        if (!token) {
            alert('You are not logged in.');
            window.location.href = '/login';
            return;
        }

        const form_data = new FormData();
        form_data.append('name', itemDetails.name);
        form_data.append('price', itemDetails.price);
        form_data.append('description', itemDetails.description);
        form_data.append('category', JSON.stringify(itemDetails.category));
        try {
            const response = await fetch('/api/auth/additems', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(itemDetails),
            });


            // const responseText = await response.text();
            // console.log("Raw Response:", responseText);

            // try {
            //     data = JSON.parse(responseText); // Try parsing as JSON
            // } catch (err) {
            //     console.error("Response is not valid JSON:", responseText);
            //     alert("Server returned an unexpected response. Check the console.");
            //     return;
            // }

            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                window.location.href = '/additems';
            }
            else {
                const errorData = await response.json();
                console.error("Error Response Data:", errorData);
                alert(errorData.error || 'Log in again');
                window.location.href = '/login';
            }
        }
        catch (err) {
            console.error(err.response?.data || err.message);
            alert(err.response?.data?.data || "Item addition failed");
        }
    };



    return (
        <Fragment>
            <Dashboard />
            <div className="add_item">
                <div className="heading1" style={{ marginBottom: "3vh", }}>
                    Add new product
                </div>
                <div>
                    <input name='name' type="text" placeholder='Item Name' value={itemDetails.name} style={{ fontSize: "2.5vh", }} onChange={handleChange} /><br />
                    <input name='price' type="text" placeholder='Price' value={itemDetails.price} style={{ fontSize: "2.5vh", }} onChange={handleChange} /><br />
                    <input name='description' type="text" placeholder='Brief Description' value={itemDetails.description} style={{ fontSize: "2.5vh", }} onChange={handleChange} /><br />
                    <CategorySelector onCategoryChange={handleCategoryChange} />
                    <center><button className="add_to_cart" style={{ margin: "6vh", padding: "2vh", fontSize: "3vh", height: "8vh", width: "50%", }} onClick={handleSubmit}>Add Item</button></center>
                </div>

            </div>
        </Fragment>
    )
};

export default AddItems;