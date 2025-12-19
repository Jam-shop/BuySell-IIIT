import React, { useEffect, useState, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Dashboard from './dashboard.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';


function Filters({ selectCategories, priceRange, categorySelection, priceRangeSelection }) {
    const categories = ["Food/Snacks", "Electronics", "Clothes", "Cosmetics", "Home supplies", "Books", "Tickets/Coupons", "Room decor", "Others"];
    const priceRanges = ["< Rs. 50", "Rs. 50 - Rs. 100", "Rs. 100 - Rs. 200", "Rs. 200 - Rs. 500", "Rs. 500 - Rs. 2000", "Rs. 2000 - Rs . 5000", "> Rs. 5000"];

    return (
        <Fragment>
            <div className='filters'>
                Categories
                {categories.map((category, index) => (
                    <button className={selectCategories.includes(category) ? "filter_button_checked" : "filter_button_unchecked"} key={index} onClick={() => categorySelection(category)}>{category}</button>
                ))}
            </div>
            <div className='filters'>
                Price
                {priceRanges.map((price, index) => (
                    <button className={priceRange.includes(price) ? "filter_button_checked" : "filter_button_unchecked"} key={index} onClick={() => priceRangeSelection(price)}>{price}</button>
                ))}
            </div>
        </Fragment>
    )
}

function Individual_Item({ searchQuery, selectCategories, priceRange }) {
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

                const response = await fetch('/api/auth/products', {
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

    const filteredItems = items.filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectCategories.length === 0 || selectCategories.some(category => item.category.includes(category));
        const matchesPriceRange = priceRange.length === 0 || priceRange.some(range => {
            // Assuming price ranges are in numeric values for comparison, like Rs. 100 - Rs. 200
            const price = item.price;
            if (range === "< Rs. 50" && price < 50) return true;
            if (range === "Rs. 50 - Rs. 100" && price >= 50 && price <= 100) return true;
            if (range === "Rs. 100 - Rs. 200" && price >= 100 && price <= 200) return true;
            if (range === "Rs. 200 - Rs. 500" && price >= 200 && price <= 500) return true;
            if (range === "Rs. 500 - Rs. 2000" && price >= 500 && price <= 2000) return true;
            if (range === "Rs. 2000 - Rs . 5000" && price >= 2000 && price <= 5000) return true;
            if (range === "> Rs. 5000" && price > 5000) return true;
            return false;
        });

        return matchesSearch && matchesCategory && matchesPriceRange;
    });

    const navigate = useNavigate();
    const handleItemClick = (itemID) => {
        navigate(`/products/${itemID}`);
    }
    

    return (
        <Fragment>
            <div className='products'>
                { filteredItems.length > 0 ? (
                    <>
                        {filteredItems.map((item, index) => (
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
                    </>
                ) : (
                    <center><div className='messages'>No items on sale right now!</div></center>
                )}
            </div>
        </Fragment>
    )
}

function Product_Page() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectCategories, setCategories] = useState([]);
    const [priceRange, setPriceChange] = useState("");

    const categories = ["Food/Snacks", "Electronics", "Clothes", "Cosmetics", "Home supplies", "Books", "Tickets/Coupons"];
    const priceRanges = ["< Rs. 50", "Rs. 50 - Rs. 100", "Rs. 100 - Rs. 200", "Rs. 200 - Rs. 500", "Rs. 500 - Rs. 2000", "Rs. 2000 - Rs . 5000", "> Rs. 5000"];

    const categorySelection = (category) => {
        setCategories(prevCategories => prevCategories.includes(category) ? prevCategories.filter((item) => item !== category) : [...prevCategories, category]);
    };

    const priceRangeSelection = (range) => {
        setPriceChange(prevRange => prevRange.includes(range) ? prevRange.filter((item) => item !== range) : [...prevRange, range]);
    };
    return (
        <Fragment>
            <Dashboard />
            <div className='products_page'>
                <center>
                    <input placeholder='Search' style={{ width: "60vw", }} value={ searchQuery } onChange={(e) => setSearchQuery(e.target.value)} />
                    <FontAwesomeIcon icon={faMagnifyingGlass} flip='horizontal' style={{ color: "#ffffff", fontSize: "3vh", }} /><br />
                    <Filters selectCategories={selectCategories} priceRange={priceRange} categorySelection={categorySelection} priceRangeSelection={priceRangeSelection} />
                </center>
                <Individual_Item searchQuery={searchQuery} selectCategories={selectCategories} priceRange={priceRange} />
            </div>
        </Fragment>
    );
}

export default Product_Page;