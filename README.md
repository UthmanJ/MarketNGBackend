# 🛒 MarketNG Backend — REST API

The backend REST API for MarketNG, a full-stack Nigerian mobile marketplace application. Built with Node.js, Express, and MongoDB, this API powers buyer, seller, and admin functionality with JWT authentication and Cloudinary image storage.

---

## 🚀 Live API
https://marketng-backend.onrender.com/

> **Note:** Hosted on Render's free tier — first request may take 30-60 seconds to wake up.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js | REST API framework |
| MongoDB Atlas | Cloud database |
| Mongoose | Database ODM |
| JWT | Authentication tokens |
| bcryptjs | Password hashing |
| Cloudinary | Product image storage |
| Multer | File upload handling |
| CORS | Cross-origin requests |
| dotenv | Environment variables |
| Render | Cloud hosting |

---

## 🏗️ Project Structure

MarketNGBackend/
├── config/
│   └── cloudinary.js        # Cloudinary + Multer configuration
├── middleware/
│   └── auth.js              # JWT auth, seller, admin middleware
├── models/
│   ├── User.js              # User schema (buyer/seller/admin)
│   ├── Product.js           # Product schema with ratings
│   ├── Order.js             # Order schema with status tracking
│   └── Cart.js              # Shopping cart schema
├── routes/
│   ├── authRoutes.js        # Register + Login
│   ├── productRoutes.js     # Product CRUD + reviews
│   ├── cartRoutes.js        # Cart management
│   ├── orderRoutes.js       # Order placement + tracking
│   └── adminRoutes.js       # Admin dashboard + controls
├── .env                     # Environment variables (not committed)
├── .gitignore
├── package.json
└── server.js                # Entry point


---

## 📊 API Reference

### 🔐 Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user (buyer or seller) |
| POST | `/api/auth/login` | Public | Login and receive JWT token |

### 🛍️ Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | Get all approved products (supports ?category, ?search, ?sort) |
| GET | `/api/products/:id` | Public | Get single product with reviews |
| POST | `/api/products` | Seller | Add new product (with image upload) |
| PUT | `/api/products/:id` | Seller | Update own product |
| DELETE | `/api/products/:id` | Seller | Delete own product |
| GET | `/api/products/seller/myproducts` | Seller | Get own products |
| POST | `/api/products/:id/review` | Buyer | Add product review |

### 🛒 Cart
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/cart` | Buyer | Get current cart |
| POST | `/api/cart/add` | Buyer | Add item to cart |
| PUT | `/api/cart/update` | Buyer | Update item quantity |
| DELETE | `/api/cart/remove/:productId` | Buyer | Remove item from cart |
| DELETE | `/api/cart/clear` | Buyer | Clear entire cart |

### 📦 Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Buyer | Place order from cart |
| GET | `/api/orders/myorders` | Buyer | Get own order history |
| GET | `/api/orders/seller/orders` | Seller | Get incoming orders |
| PUT | `/api/orders/:id/status` | Seller | Update order status |
| GET | `/api/orders/admin/all` | Admin | Get all platform orders |

### 👨‍💼 Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Admin | Platform stats overview |
| GET | `/api/admin/pending-sellers` | Admin | Get unapproved sellers |
| PUT | `/api/admin/approve-seller/:id` | Admin | Approve a seller |
| PUT | `/api/admin/block-user/:id` | Admin | Block a user |
| GET | `/api/admin/users` | Admin | Get all users |

---

## 👥 User Roles

| Role | Permissions |
|---|---|
| **Buyer** | Browse products, manage cart, place orders, leave reviews |
| **Seller** | List products, manage inventory, view/update incoming orders (requires admin approval) |
| **Admin** | Full platform access, approve sellers, block users, view all data |

---

## 🔒 Security

- **JWT Authentication** — 30-day token expiry
- **bcrypt Password Hashing** — 10 salt rounds
- **Role-based Middleware** — `authMiddleware`, `sellerMiddleware`, `adminMiddleware`
- **Seller Approval Workflow** — sellers cannot list products until admin approves
- **Multi-tenant Data Isolation** — users only access their own records
- **Cloudinary Secure Upload** — images stored securely with CDN delivery

---

## 🚦 Getting Started (Local Development)

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account
- Cloudinary account

### Installation

```bash
# Clone the repository
git clone https://github.com/UthmanJ/MarketNGBackend.git

# Navigate into the project
cd MarketNGBackend

# Install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the root:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Run the Server

```bash
# Development
node server.js

# You should see:
# ✅ Connected to MongoDB
# 🚀 Server running on port 5000
```

---

## 🗄️ Data Models

### User
```javascript
{
  fullName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: 'buyer' | 'seller' | 'admin',
  shopName: String,
  shopDescription: String,
  isApproved: Boolean,
  isBlocked: Boolean
}
```

### Product
```javascript
{
  name: String,
  description: String,
  price: Number,
  category: 'Electronics' | 'Fashion' | 'Food' | 'Home' | 'Beauty' | 'Sports' | 'Books' | 'Other',
  images: [String],  // Cloudinary URLs
  stock: Number,
  seller: ObjectId,
  ratings: [{ buyer, rating, review }],
  averageRating: Number
}
```

### Order
```javascript
{
  buyer: ObjectId,
  items: [{ product, name, price, quantity, image, seller }],
  totalAmount: Number,
  deliveryAddress: String,
  phone: String,
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled',
  paymentMethod: 'card' | 'transfer' | 'cash',
  paymentStatus: 'unpaid' | 'paid'
}
```

---

## 🗺️ Roadmap

- [ ] Paystack/Flutterwave payment verification endpoint
- [ ] Push notification service (FCM)
- [ ] Redis caching for product listings
- [ ] Rate limiting middleware
- [ ] Helmet.js security headers
- [ ] MongoDB indexing optimization
- [ ] Audit logging
- [ ] Refresh token implementation

---

## 🔗 Related Repositories

| Repository | Description |
|---|---|
| [MarketNG](https://github.com/UthmanJ/MarketNG) | React Native mobile app frontend |

---

## 👨‍💻 Developer

**Usman Abdullahi**
- GitHub: [@UthmanJ](https://github.com/UthmanJ)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).