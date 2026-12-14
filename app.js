const express = require('express');
const dotenv = require('dotenv');
const session = require('express-session');
const authRoutes = require('./routes/actions');
const {rateLimit} = require('express-rate-limit');

dotenv.config();

const app = express();
app.set('trust proxy', 2);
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
const Loginlimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 3,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
const Verifylimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 3,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/login/verify', Verifylimiter);
app.use('/api/login', Loginlimiter);

app.use('/api', authRoutes);

app.use('/api', require('./routes/forms'));

app.use((req,res) => {
    res.status(404).json({error: 'Route not found'});
});

app.use((err, req, res, next) => {
  console.log(err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  //res.status(500).json({ error: 'Something went wrong' });
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});