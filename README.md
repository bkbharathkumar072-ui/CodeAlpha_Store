CodeAlpha_Store (ShopAlpha) — Simple E-commerce Store

!Node.js !Deployment !Internship !Version

A full-stack e-commerce web application developed for the CodeAlpha Full-Stack Development Internship (Task 1).

ShopAlpha provides a simple online shopping experience with product listings, product details, shopping cart management, user authentication, checkout, inventory updates, and order history.

🌐 Live Demo
Storefront: https://codealpha-store-02do.onrender.com
Health Check: https://codealpha-store-02do.onrender.com/health
Hosting Platform: Render
✨ Key Features
Product Catalogue: Browse 8 curated products with product images.
Product Details: View product information and available details.
Shopping Cart: Add, update, and remove products from the cart.
Order Processing: Complete demo checkout and manage orders.
User Authentication: User registration and login functionality.
Inventory Management: Update product stock after checkout.
Order History: Access previously placed orders.
Responsive Interface: User-friendly storefront interface.
Health Monitoring: Dedicated /health endpoint for application monitoring.
🛠️ Technology Stack
Technology	Purpose
Node.js 22	JavaScript runtime
Express.js	Backend framework
SQLite	Database management
HTML5	Frontend structure
CSS3	Responsive styling
Vanilla JavaScript	Frontend functionality
JWT	Authentication
Render	Cloud deployment
📁 Project Structure
text
CodeAlpha_Store/
├── server.js          # Express server, API routes, and health endpoint
├── db.js              # Database initialization and queries
├── public/
│   ├── index.html     # Storefront interface
│   ├── styles.css     # Responsive styling
│   ├── app.js         # Cart, authentication, and API integration
│   └── images/        # Product JPG and SVG image assets
├── IMAGE_ASSETS.md    # Product image documentation
├── render.yaml        # Render deployment configuration
├── .node-version      # Node.js runtime version
├── package.json       # Project dependencies and scripts
└── README.md          # Project documentation

🚀 Run Locally
Prerequisites
Node.js 22 or later
npm
Git
Installation

Clone the repository:

bash
git clone https://github.com/bkbharathkumar072-ui/CodeAlpha_Store.git


Navigate to the project directory:

bash
cd CodeAlpha_Store


Install dependencies:

bash
npm install


Start the application:

bash
npm start


Open the application in your browser:

text
http://localhost:3001

Windows PowerShell
powershell
node -v
npm.cmd ci
npm.cmd start

☁️ Deployment on Render

This repository includes a render.yaml Blueprint configuration for deployment on Render.

Deployment Steps
Push the project repository to GitHub.
Log in to your Render account.
Select New → Blueprint.
Connect your GitHub repository.
Render automatically detects the render.yaml configuration.
Review the deployment settings.
Deploy the application.
Open the generated Render service URL.
Production Configuration
Node.js 22 runtime.
Build command: npm ci.
Start command: npm start.
Health check endpoint: /health.
Automatically generated JWT secret.
Persistent SQLite storage mounted at /var/data.

Note: The application uses SQLite to store users, orders, and inventory information. A persistent disk is required to retain database data across deployments and restarts. Render persistent disks require a paid service plan.

⚙️ Environment Variables
Variable	Description
PORT	Application port (defaults to 3001 locally)
NODE_ENV	Application environment
JWT_SECRET	JWT authentication secret
DB_PATH	SQLite database file path

Example local configuration:

env
PORT=3001
NODE_ENV=development
JWT_SECRET=your_local_secret
DB_PATH=store.db


Never commit real credentials or production secrets to GitHub.

🔐 Security
JWT-based user authentication.
Production secrets configured through environment variables.
Database persistence through SQLite.
Sensitive configuration files excluded from version control.

Recommended .gitignore entries:

gitignore
node_modules/
.env
*.db
*.sqlite
*.sqlite3

🗺️ Future Improvements
Integrate a payment gateway sandbox.
Develop an administrator inventory dashboard.
Add product reviews and ratings.
Improve product filtering and shopping experience.
Introduce additional order management features.
🎓 Internship Information
Detail	Information
Organization	CodeAlpha
Internship	Full-Stack Development
Task	Task 1 — Simple E-commerce Store
Project	CodeAlpha_Store (ShopAlpha)
Version	2.2.0
Deployment	Render
📝 Important Note

This project is developed for educational and demonstration purposes as part of the CodeAlpha Full-Stack Development Internship.

The checkout functionality is a demonstration and does not process real payments.

⭐ If you find this project useful, consider giving this repository a star!

Developed as part of the CodeAlpha Full-Stack Development Internship.
