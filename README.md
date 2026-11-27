# Vespera Market — Full-Stack E-Commerce Demo

A full-stack e-commerce demonstration platform built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **React (Vite)**.

> **Demo Notice:** This project is an e-commerce clone created for demonstration purposes only and does not support real purchases, shipping, or payment processing.

## Features

- **Product Catalog (`/`)**: Search by keyword, filter by category (`Audio`, `Workspace`, `Home & Living`, `Wearables`, `Bags & Carry`), and sort by featured, price, rating, or newest arrivals.
- **Product Detail Pages (`/products/:slug`)**: Interactive multi-angle image gallery, stock availability, highlights, technical specifications table, quantity stepper, Add to Cart action, and related products.
- **User Authentication (`/auth`)**: Account registration and sign-in backed by MongoDB, `bcryptjs` password hashing, and HTTP-only JWT cookies.
- **Shopping Cart (Slide-over Drawer & `/cart`)**: Add, remove, clear, and update item quantities. Guest carts stored in `localStorage` automatically merge into the user's MongoDB cart upon sign-in or registration.

## Tech Stack

- **Backend**: Node.js, Express, Mongoose, MongoDB, bcryptjs, jsonwebtoken, cookie-parser
- **Frontend**: React 18, React Router v7, Vite, Lucide icons, Modern CSS (`<dialog>`, scroll-snap drawers, View Transitions, `:user-invalid` validation)

## Getting Started

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set `MONGODB_URI` in `server/.env`).
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Seed the product catalog (also auto-seeds on first server startup if empty):
   ```bash
   npm run seed
   ```
4. Start both the API server (`http://localhost:5001`) and React dev server (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
