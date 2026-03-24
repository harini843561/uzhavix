# 🌿 Farmer Market — Setup Instructions

## BACKEND SETUP (Django)

### Step 1 — Open terminal in VS Code, go to backend folder
```
cd backend
venv\Scripts\activate
```

### Step 2 — Install packages
```
pip install -r requirements.txt
```

### Step 3 — Create PostgreSQL database
- Open pgAdmin 4
- Right-click Databases → Create → Database
- Name it: farmer_market_db
- Save

### Step 4 — Check your password in settings.py
Open: backend/farmer_market_backend/settings.py
Find DATABASES and make sure PASSWORD matches your PostgreSQL password.

### Step 5 — Run migrations
```
python manage.py makemigrations users
python manage.py makemigrations products
python manage.py makemigrations orders
python manage.py makemigrations reviews
python manage.py makemigrations wishlist
python manage.py migrate
```

### Step 6 — Create admin user
```
python manage.py createsuperuser
```

### Step 7 — Add product categories (do this once)
```
python manage.py shell
```
Then type:
```python
from products.models import Category
for name in ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Other']:
    Category.objects.create(name=name)
exit()
```

### Step 8 — Start Django server
```
python manage.py runserver
```
Backend runs at: http://localhost:8000

---

## FRONTEND SETUP (React)

### Open a NEW terminal tab in VS Code

### Step 1 — Go to frontend folder
```
cd frontend
```

### Step 2 — Install packages
```
npm install
```

### Step 3 — Start React app
```
npm start
```
Frontend runs at: http://localhost:3000

---

## USING THE APP

1. Go to http://localhost:3000
2. Register as a Farmer → add products from dashboard
3. Register as a Customer → browse products, add to cart, place orders
4. Admin panel: http://localhost:8000/admin

---

## API ENDPOINTS REFERENCE

| Method | URL | What it does |
|--------|-----|--------------|
| POST | /api/token/ | Login (get JWT token) |
| POST | /api/users/register/ | Register new user |
| GET | /api/users/profile/ | Get logged in user info |
| GET | /api/products/ | List products (filter by ?district=Chennai) |
| POST | /api/products/ | Add product (farmer only) |
| GET | /api/products/{id}/ | Get single product |
| GET | /api/products/my/ | Farmer's own products |
| GET | /api/products/categories/ | List categories |
| GET | /api/orders/cart/ | View cart |
| POST | /api/orders/cart/ | Add item to cart |
| DELETE | /api/orders/cart/ | Remove item from cart |
| GET | /api/orders/ | Customer's orders |
| POST | /api/orders/ | Place order |
| GET | /api/orders/farmer/ | Farmer's incoming orders |
| PATCH | /api/orders/{id}/status/ | Update order status |
| GET | /api/reviews/?product=1 | Get reviews for a product |
| POST | /api/reviews/ | Submit review |
| GET | /api/wishlist/ | View wishlist |
| POST | /api/wishlist/ | Toggle wishlist item |
