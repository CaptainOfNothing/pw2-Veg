const express = require('express');
const router = express.Router();
const db = require('../database/db');
const path = require('path');


router.get('/database', async (req, res) => {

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
});


router.post('/devGameForm', async (req, res) => {

        const { GameTitle, TracksInOST, ReleaseDate, DeveloperAlias} = req.body;
        const devId = await db.prepare('SELECT DevID FROM Developer WHERE Alias = ?').get(DeveloperAlias)?.DevID;


        if(devId === undefined){
            res.status(400).json({ error: 'Developer not found' });
        } else {
            const sql = 'INSERT INTO Game (GameTitle, TracksInOST, Developer, ReleaseDate) VALUES (?, ?, ?, ?)';
            await db.prepare(sql).run(GameTitle, TracksInOST, devId, ReleaseDate);

            res.json({ ok: true });
        }
      });


module.exports = router;