import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';


const ItemSchema = new mongoose.Schema({
    // pic: {type: String, required: true},
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String, required: false },
    category: { type: [String], required: false },
    sellerID: { type: mongoose.Schema.Types.ObjectId, ref:'Users' },
});

const UsersSchema = new mongoose.Schema({
    profilePicture: { type: String, default: 'https://res.cloudinary.com/djcim7uee/image/upload/w_1000,ar_1:1,c_fill,g_auto,e_art:hokusai/v1738603740/Screenshot_from_2025-02-03_22-53-45_fy09nz.png' },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    dob: { type: Date, required: true },
    contactNumber: { type: String, required: true },
    password: { type: String, required: true },
    cartItems: [{ type: mongoose.Schema.Types.ObjectId, ref:'Items' }],
});

const OrdersSchema = new mongoose.Schema({
    buyerID: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
    sellerID: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
    itemID: { type: mongoose.Schema.Types.ObjectId, ref: 'Items', required: true },
    amount: { type: Number, required: true },
    encryptedOTP: { type: String, required: true },
    encryptedOTP_iv: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Completed"], required: true }
});


UsersSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// OrdersSchema.pre('save', async function (next) {
//     if (!this.isModified('encryptedOTP')) return next();
//     const otp = Math.floor(100000 + Math.random() * 900000).toString();
//     const encrypted = encrypt(otp);

//     this.encryptedOTP = encrypted.encryptedData;
//     this.encryptedOTP_iv = encrypted.iv;

//     next();
// });


const Items = mongoose.model('Items', ItemSchema);
const Users = mongoose.model('Users', UsersSchema);
const Orders = mongoose.model('Orders', OrdersSchema);

export default { Users, Items, Orders };