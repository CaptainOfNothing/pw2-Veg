const express = require('express');
const router = express.Router();
const db = require('../database/db');
const path = require('path');



router.get('/database', async (req, res) => {

try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({ error: 'Not logged in' });
    }

    const rows = await db.prepare(`
      SELECT Track.TrackTitle  AS Track,
             Game.GameTitle    AS Game,
             Artist.Alias      AS Artist,
             Track.TrackLength AS "Track Length",
             Track.ReleaseYear AS "Release Year",
             Track.FilePath       AS Radio
      FROM Track
      INNER JOIN Game   ON Game.GameID     = Track.GameTitle
      INNER JOIN Artist ON Artist.ArtistID = Track.Artist
      WHERE Track.UploadedBy = ?
    `).all(req.session.userId);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;