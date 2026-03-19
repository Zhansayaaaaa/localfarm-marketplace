# Online Marketplace for Local Farmers

Modern full‑stack marketplace for buying fresh products directly from local farmers.

## Tech stack

- **Frontend**: HTML, CSS, Vanilla JavaScript (single‑page app)
- **Backend**: Node.js, Express, REST API
- **Database**: MongoDB (via Mongoose)

## Run backend

1. Install Node.js (LTS) and MongoDB locally.
2. In a terminal:

```bash
cd "c:/Users/user/Desktop/Online Marketplace for Local Farmers/backend"
npm install
cp .env.example .env   # on Windows, create .env manually if needed
```

3. Edit `.env` if necessary (MongoDB URI, JWT secret).

4. Start the API:

```bash
npm run dev
```

Backend will run on `http://localhost:5000`.

## Run frontend

Open `index.html` in a browser (for example via Live Server or static file server so that CORS origin matches).  
The UI is already wired for:

- User registration and login (`/api/auth/register`, `/api/auth/login`)
- Product listing and farmer product CRUD (`/api/products`)
- Cart operations (`/api/cart/*`)
- Checkout orders (`/api/orders`)

