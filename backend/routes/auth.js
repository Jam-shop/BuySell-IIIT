import express from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import models from '../models/User.js';
import codefuncs from '../config/encryption.js';
import { verify } from 'crypto';
import axios from 'axios';


const { Users, Items, Orders } = models;
const { encrypt, decrypt } = codefuncs;
const router = express.Router();

//MIDDLEWARES
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token.' });
    }
};


//ROUTES
router.post('/login', async (req, res) => {
    try {
        const { email, password, captchaToken } = req.body;

        if (!captchaToken) {
            return res.status(400).json({ error: "reCAPTCHA verification failed." })
        }
        if (!email || !password) {
            return res.status(400).json({ error: 'Fill all the fields.' });
        }

        const secretKey = process.env.RECAPTCHA_KEY;
        const verifyUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${captchaToken}`;
        try {
            const response = await axios.post(verifyUrl);
            if (!response.data.success) {
                return res.status(400).json({ error: "Invalid reCAPTCHA" });
            }
    
            const user = await Users.findOne({ email: email });
            if (!user) {
                return res.status(404).json({ error: 'User not found.' });
            }
    
            const pw = await bcrypt.compare(password, user.password);
            if (!pw) {
                return res.status(400).json({ error: 'Invalid email/password.' });
            }
    
            const token = jwt.sign(
                { id: user._id, email: user.email },
                process.env.JWT_SECRET
            );
            res.json({ message: "Login successful", token: token });
    
        }
        catch (error) {
            res.status(500).json({ error: "reCAPTCHA validation failed" });
        }
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, email, dob, contactNumber, password } = req.body;

        console.log("my body: ", req.body);
        if (!firstName || !lastName || !email || !dob || !contactNumber || !password) {
            return res.status(400).json({ error: 'All fields are required.' });
        }
        const new_user = new Users({ firstName, lastName, email, dob, contactNumber, password });
        await new_user.save();
        
        return res.status(201).json({ message: 'User registered successfully.'});
    } 
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/profile', authenticate, async (req, res) => {
    try {
        const userID = req.user.id;
        const user = await Users.findById(userID).select('-cartItems');

        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json(user);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.post('/profile', authenticate, async(req, res) => {
    try {
        const userID = req.user.id;
        const { firstName, lastName, email, dob, contactNumber } = req.body;
        

        if (!firstName || !lastName || !email || !dob || !contactNumber) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const updated_data = {firstName, lastName, email, dob, contactNumber};
        const updated_user = await Users.findByIdAndUpdate(userID, updated_data);
        
        return res.status(201).json({ message: "Profile updated successfully." })
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/products', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;
        console.log("User ID: ", userID);

        const items = await Items.find({ sellerID: { $ne: userID } }).populate('sellerID', 'firstName lastName').exec();
        const shortlisted_products = await Promise.all(items.map(async (product) => {
            const count = await Orders.countDocuments({ itemID: product._id });
            return count > 0 ? null : product;
        }));

        console.log("Item list: ", shortlisted_products.filter(Boolean));
        return res.status(200).json(shortlisted_products.filter(Boolean));
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.post('/additems', authenticate, async(req, res) => {
    try {
        console.log("Printing body:", req.body);
        const { name, price, description, category } = req.body;
        if (!name || !price ) {
            return res.status(400).json({ error: 'The item Name and price fields cannot be empty' });
        }

        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const sellerID = decoded.id;
        
        // const new_item = new Items({ new_imageURL, name, price, description, category, sellerID });
        const new_item = new Items({ name, price, description, category, sellerID });
        await new_item.save();

        return res.status(201).json({ message: 'Item added successfully' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/products/:itemID', authenticate, async (req, res) => {
    try {
        const { itemID } = req.params;
        const item_details = await Items.findById(itemID).populate('sellerID', 'firstName lastName email contactNumber').exec();
        const sale_availability = await Orders.countDocuments({ itemID: itemID });

        return res.status(200).json({item_details, sale_availability});
    }
    catch(err) {
        return res.status(500).json({ error: err.message });
    }
});

router.post('/products/:itemID', authenticate, async(req, res) => {
    try {
        const { itemID } = req.params;
        if (!itemID) {
            return res.status(400).json({ error: 'Item token not sent.' });
        }

        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const sellerID = decoded.id;

        await Users.updateOne({ _id: sellerID }, { $push: { cartItems: itemID } });

        return res.status(201).json({ message: 'Added to cart.' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/orders/pending', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;
        console.log("User ID:", userID);

        const pending_orders = await Orders.find({ buyerID: userID, status: "Pending" }).populate('sellerID', 'firstName lastName').populate('itemID', 'name price').exec();
        console.log("Pending orders: ", pending_orders);
        console.log('I am working here pt1');


        const pending_orders_withOTP = await Promise.all(pending_orders.map((item) => {
            try{    
                console.log('I am working here pt2');
                const decryptedOTP = decrypt(item.encryptedOTP, item.encryptedOTP_iv);
                console.log('I am working here pt3');
                const updatedItem = {
                    ...item.toObject(),
                    otp: decryptedOTP
                };
                console.log('I am working here pt4', updatedItem.otp);
                return updatedItem;
            }
            catch (error) {
                console.error('Could not decrypt OTP:', error);
                return { ...item.toObject(), otp: null };
            }
        }));

        pending_orders_withOTP.forEach(order => {
            console.log(`Order ID: ${order._id}, Decrypted OTP: ${order.otp}`);
        });
        
    
        return res.status(200).json(pending_orders_withOTP);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/orders/history', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;
        console.log("User ID:", userID);

        const prev_orders = await Orders.find({ buyerID: userID, status: "Completed" }).populate('sellerID', 'firstName lastName').populate('itemID', 'name price').exec();
        console.log("Order history: ", prev_orders);
        return res.status(200).json(prev_orders);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/orders/sales', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;
        console.log("User ID:", userID);

        const pending_orders = await Orders.find({ sellerID: userID, status: "Completed" }).populate('buyerID', 'firstName lastName').populate('itemID', 'name price').exec();
        console.log("Pending orders: ", pending_orders);
        return res.status(200).json(pending_orders);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/cart', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;

        const cart_items = await Users.findById(userID).select('cartItems').populate({path: 'cartItems', select: 'name price sellerID', populate: {path: 'sellerID', select: 'firstName lastName'}}).exec();
        return res.status(200).json(cart_items.cartItems);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.post('/cart', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;

        const cart_items = await Users.findById(userID).populate({path: 'cartItems', select: 'name price sellerID', populate: {path: 'sellerID', select: 'firstName lastName'}}).exec();

        const new_orders = cart_items.cartItems.map((item) => {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const encrypted = encrypt(otp);
            return {
                buyerID: userID, 
                sellerID: item.sellerID, 
                itemID: item._id, 
                amount: item.price, 
                encryptedOTP: encrypted.encryptedData,
                encryptedOTP_iv: encrypted.iv,
                status: "Pending" 
            };
        });

        await Orders.insertMany(new_orders);
        await Users.findByIdAndUpdate(userID, { $set: { cartItems: [] } });
        
        return res.status(200).json({ message: "Order placed." });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.get('/delivery', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: "No token found. Log in again." });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;
        console.log("User ID:", userID);

        const pending_orders = await Orders.find({ sellerID: userID, status: "Pending" }).populate('buyerID', 'firstName lastName').populate('itemID', 'name price').exec();
        console.log(pending_orders);

        const pending_orders_withOTP = await Promise.all(pending_orders.map((item) => {
            try{    
                console.log('I am working here pt2');
                const decryptedOTP = decrypt(item.encryptedOTP, item.encryptedOTP_iv);
                console.log('I am working here pt3');
                const updatedItem = {
                    ...item.toObject(),
                    otp: decryptedOTP
                };
                console.log('I am working here pt4', updatedItem.otp);
                return updatedItem;
            }
            catch (error) {
                console.error('Could not decrypt OTP:', error);
                return { ...item.toObject(), otp: null };
            }
        }));
    
        return res.status(200).json(pending_orders_withOTP);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

router.post('/delivery', authenticate, async(req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            res.status(401).json({ error: "No token found. Log in again." })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userID = decoded.id;

        console.log("Seller ID:", userID);
        console.log("Request Body:", req.body);
        console.log(req.body.id, req.body.otp);

        // const pending_orders = await Orders.findOne({ sellerID: userID, status: "Pending" });
        const order = await Orders.findOne({ _id: req.body.id, sellerID: userID });
        console.log(order);
        if (!order) {
            return res.status(404).json({ error: "Order not found or already completed." });
        }

        const decryptedOTP = decrypt(order.encryptedOTP, order.encryptedOTP_iv);
        console.log("Decrypted OTP:", decryptedOTP);
        console.log("Provided OTP:", req.body.otp);

        const updateResult = await Orders.updateOne({ _id: order._id }, { status: "Completed" });

        if (updateResult.modifiedCount === 0) {
            return res.status(500).json({ error: "Failed to update order status." });
        }

        return res.status(200).json({ message: "Hope you have received your order :D" })
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});



export default router;