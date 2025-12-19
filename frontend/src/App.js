import Login_Reg from "./pages/login_registration.js";
import Login from "./pages/login.js";
import Signup from "./pages/regi.js";
import Profile from "./pages/profile.js";
import Product_Page from "./pages/products.js";
import Delivery from "./pages/delivery.js";
import MyCart from "./pages/cart.js";
import Orders from "./pages/orders.js";
import AddItems from "./pages/add_items.js";
import Item from "./pages/indi_item.js";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './App.css';

function App() {
	return (
		<Router>
			<Routes>
				<Route path="/" element={<Login_Reg />} />
				<Route path="/login" element={<Login />} />
				<Route path="/signup" element={<Signup />} />
				<Route path="/profile" element={<Profile />} />
				<Route path="/products" element={<Product_Page />} />
				<Route path="/products/:itemID" element={<Item />} />
				<Route path="/orders" element={<Orders />} />
				<Route path="/delivery" element={<Delivery />} />
				<Route path="/mycart" element={<MyCart />} />
				<Route path="/additems" element={<AddItems />} />
			</Routes>
		</Router>
	);
}

export default App;
