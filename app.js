const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const session = require('express-session');
const authRoutes = require('./routes/actions');

dotenv.config();

const app = express();
app.use(cors({
    origin: ['http://127.0.0.1:5502', 'http://localhost:5502'],
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30*60*1000
  }
}));

app.use('/api', authRoutes);

app.use((req,res) => {
    res.status(404).json({error: 'Route not found'});
});

app.use((err, req, res, next) => {
  console.log(err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});