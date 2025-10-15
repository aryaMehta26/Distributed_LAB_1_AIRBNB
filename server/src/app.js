import express from 'express';
import cors from 'cors';
import session from 'express-session';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'changeme',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Airbnb Clone API Server' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
