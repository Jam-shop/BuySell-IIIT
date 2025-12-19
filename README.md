# Buy and Sell @ IIIT
A MERN stack based buy and sell platform built for the IIIT community. The application allows users to list items for sale, search and filter items, manage carts, place orders and securely complete transactions using OTP-based verification.

## How to run

**Backend**
```
cd backend
npm install
npm start
```
**Frontend**
```
cd frontend
npm install
npm start
```

## Features
* Restricts access to IIIT email IDs only
* Protects all routes using token-based authentication
* Maintain transaction integrity using hashed OTPs
* Provide a smooth, session-persistent user experience

## Users
Every authenticated user can act as a buyer or a seller.
1. A buyer can search, add to cart and place orders for items.
2. A seller can list items, deliver orders and close transactions.
