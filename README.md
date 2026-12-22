# UniSphere

**Your Campus. Your Community. Your Universe.**

UniSphere is a MERN-based campus community platform that brings essential student services together in one place. It helps students connect, collaborate, trade products, recover lost belongings, generate study materials, and practice interviews.

## Features

### 1. AI Interview Practice

- Select job role, experience level, and interview mode.
- AI-powered interview questions.
- Voice-based interaction and speech recognition.
- Resume upload and analysis.
- Interview performance evaluation and feedback.

### 2. AI Exam Notes Generator

- Generate study notes based on topics.
- AI-powered learning content.
- Diagrams and charts.
- PDF export support.
- Credit-based generation system.

### 3. Campus Marketplace

- Create product listings.
- Browse available products.
- Connect with sellers.
- Buy and sell within the campus community.

### 4. Lost & Found

- Report lost belongings.
- Publish found-item listings.
- Browse and search listings.
- Connect with item owners.

### 5. Real-Time Messaging

- Connect with other users.
- Real-time communication using Socket.IO.
- Share messages and supported media.

### 6. Authentication and User Management

- User registration and login.
- Google authentication using Firebase.
- JWT-based authentication.
- User profiles and theme preferences.

### 7. Payments and Credits

- Razorpay payment integration.
- Credit-based feature access.
- Server-side payment verification.

---

## Technology Stack

| Layer                   | Technologies               |
| ----------------------- | -------------------------- |
| Frontend                | React 19, Vite             |
| Styling                 | Tailwind CSS               |
| State Management        | Redux Toolkit              |
| Routing                 | React Router               |
| Backend                 | Node.js, Express.js        |
| Database                | MongoDB, Mongoose          |
| Authentication          | JWT, Firebase              |
| Real-Time Communication | Socket.IO                  |
| File Storage            | Cloudinary                 |
| Payments                | Razorpay                   |
| AI Features             | AI content generation APIs |
| Charts and Diagrams     | Recharts, Mermaid          |

## Project Structure

```text
UniSphere/
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ assets/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ context/
â”‚   â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ redux/
â”‚   â”‚   â””â”€â”€ servers/
â”‚   â”œâ”€â”€ index.html
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ config/
â”‚   â”œâ”€â”€ controllers/
â”‚   â”œâ”€â”€ middleware/
â”‚   â”œâ”€â”€ models/
â”‚   â”œâ”€â”€ routes/
â”‚   â”œâ”€â”€ index.js
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ README.md
â””â”€â”€ .gitignore
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB connection
- Firebase project credentials
- Cloudinary account
- Razorpay account
- Required AI API credentials

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd UniSphere
```

Replace `YOUR_REPOSITORY_URL` with your actual repository URL.

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `backend` directory.

Configure the following variables:

```env
PORT=
MONGOSE_URL=
CLIENT_URL=
JWT_SECRET=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

OPENROUTER_API_KEY=
GEMINI_API_KEY=

CLOUD_NAME=
CLOUD_API_KEY=
CLOUD_API_SECRET=
```

Add the actual credentials locally. Never commit API keys, passwords, or secret values to GitHub.

Configure Firebase client credentials in the frontend according to your Firebase configuration.

### 5. Start the backend

From the backend directory:

```bash
npm run dev
```

### 6. Start the frontend

From the frontend directory:

```bash
npm run dev
```

Vite will display the local development URL in the terminal, usually:

```text
http://localhost:5173
```

---

## Production Build

To create a frontend production build:

```bash
cd frontend
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Deployment

The project frontend has been configured for Vercel deployment, with a separate Node.js backend.

Configure the required environment variables and production URLs in the respective deployment environments before deploying.

## Project Vision

UniSphere aims to create a connected campus ecosystem where students can:

- Learn smarter with AI-powered study tools.
- Prepare for interviews.
- Buy and sell products.
- Recover lost belongings.
- Communicate and collaborate.
- Access useful campus services from one platform.

**Your Campus. Your Community. Your Universe.**

---

## Author

**Pranshu Chauhan**

Full Stack Developer
MERN Stack | AI Projects | Web Applications

---

_Build connections. Share knowledge. Experience your campus with UniSphere._



## Live Demo

🚀 **Live Website:** https://uni-sphere-orcin.vercel.app/

**GitHub Repository:** https://github.com/makka-kalyan/UniSphere