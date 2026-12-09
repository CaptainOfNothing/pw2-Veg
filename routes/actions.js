const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../database/db');
const path = require('path');
const qrcode = require('qrcode');
const {OTP} = require('otplib');
const otp = new OTP();

function isAuthenticated(req, res, next) {
  if (req.session.userId)
    return next();
    res.status(401).json({ error: 'Not logged in' });
  }

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }
    if(!password || password.length < 8 || password.length > 72) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long and no longer than 72 characters' });
    }
    try{
      const existUsername = db.prepare('SELECT UserID FROM User WHERE Username = ?').get(username);
      if(existUsername){
        return res.status(400).json({ error: 'Username already exists' });
      }
    const hashedPassword = await bcrypt.hash(password, 12);
    const sql = 'INSERT INTO User (Username, Password, Role) VALUES (?, ?, ?)';
    db.prepare(sql).run(username, hashedPassword, 'dev');
    res.status(201).json({ message: 'Thank you for registering. An admin will review your account.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error registering user' });
  }
});

router.post('/login', async(req,res) => {
     const {username, password}=req.body;
     
     if(!username || !password){
        return res.status(400).json({error: 'Username and password are required'});
     }

     const user = db.prepare('SELECT * FROM User WHERE Username = ?').get(username);
     const ok = await bcrypt.compare(password,user.Password);
     if(!user){
        return res.status(401).json({error: 'Invalid username or password'});
     }
     if(!ok){
        return res.status(401).json({error: 'Invalid username or password'});
     }
     if(user.ApprovalStatus === 'Pending'){
        return res.status(401).json({error: 'Account is still waiting for approval'});
     }
     if(user.ApprovalStatus === 'Rejected'){
        return res.status(401).json({error: 'Account has been rejected'});
     }

  req.session.regenerate(async(err) => {
    if (err) return res.status(500).json({ error: "session_error" });
    req.session.pendingUserId = user.UserID;
    
    try{
      if(user.mfaEnabled){
        return req.session.save(() => res.json({ mfaRequired: true, setup: false }));
      }
      const secret = otp.generateSecret();
      const uri = otp.generateURI({
        issuer: 'PW2',
        label: user.Username,
        secret: secret
      });
      const qr = await qrcode.toDataURL(uri);
      db.prepare('UPDATE User SET SecretKey = ? WHERE UserID = ?').run(secret, user.UserID);
      req.session.pendingUserId = user.UserID;
      req.session.save(() => res.json({ mfaRequired: true, setup: true, qr }));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Login failed" });
    }
  });
  });

  router.post('/login/verify', async (req, res) => {
    const pendingUserId = req.session.pendingUserId;
    if (!pendingUserId) {
      return res.status(400).json({ error: 'No pending login' });
    }
    const user = db.prepare('SELECT * FROM User WHERE UserID = ?').get(pendingUserId);
    if (!user || !user.SecretKey) {
      return res.status(400).json({ error: 'User or secret key not found' });
    }
    const code = String(req.body.code);
    const result = await otp.verify({token: code, secret: user.SecretKey});
    if (!result.valid) {
      return res.status(401).json({ error: 'Invalid code' });
    }
    if (!user.mfaEnabled) {
      db.prepare('UPDATE User SET mfaEnabled = 1 WHERE UserID = ?').run(user.UserID);
    }
    
    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ error: 'session_error' });
      req.session.userId = user.UserID;
      req.session.role = user.Role;
      req.session.save(() => res.json({authenticated: true}));
    });
  });


router.get('/profile', isAuthenticated, (req, res) => {
  const user = db
    .prepare('SELECT UserID, Username, Role, ApprovalStatus FROM User WHERE UserID = ?')
    .get(req.session.userId);

  if (!user) {
    return res.status(401).json({ error: 'Not logged in' });
  }
  res.json({ user });
});

router.post('/logout', (req,res) => {
   req.session.destroy((err) => {
    if(err){
        return res.status(500).json({error: 'Could not log out'});
    }
    res.clearCookie('connect.sid');
    res.json({message: 'Logged out'});
   });
});

router.get('/dashboard', (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/index.html');
  }
  const page = req.session.role === 'admin' ? 'admin.html' : req.session.role === 'dev' ? 'dev.html' : null;
  if (!page) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.sendFile(path.join(__dirname, '..', 'private', 'pages', page));
});
module.exports = router;






router.get('/api/database', (rq, res) => {
  const rows = db.prepare(`
    SELECT Track.TrackTitle  AS Track,
           Game.GameTitle    AS Game,
           Artist.Alias      AS Artist,
           Track.TrackLength AS "Track Length",
           Track.ReleaseYear AS "Release Year",
           Track.Radio       AS Radio
    FROM Track
    INNER JOIN Game   ON Game.GameID     = Track.GameTitle
    INNER JOIN Artist ON Artist.ArtistID = Track.Artist
    WHERE Track.UploadedBy = ?
  `).all(req.session.userId);
});