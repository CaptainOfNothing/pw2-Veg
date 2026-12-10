const express = require('express');
const router = express.Router();
const db = require('../database/db');
const path = require('path');


router.get('/database', async (req, res) => {

    const rows = await db.prepare(`
      SELECT 
             Track.TrackID     AS "Track ID",
             Track.TrackTitle  AS Track,
             Game.GameTitle    AS Game,
             Artist.Alias      AS Artist,
             Developer.Alias   AS Developer,
             Track.FilePath    AS Radio
      FROM Track
      INNER JOIN Game ON Game.GameID = Track.GameTitle
      INNER JOIN Artist ON Artist.ArtistID = Track.Artist
      INNER JOIN Developer ON Game.Developer = Developer.DevID
      WHERE Track.UploadedBy = ?
    `).all(req.session.userId);

    res.json(rows);
});

router.post('/devCreatorForm', async (req, res) => {
        const { DeveloperAlias, ArtistAlias} = req.body;

        const devId = await db.prepare('SELECT DevID FROM Developer WHERE Alias = ?').get(DeveloperAlias)?.DevID;
        const artistId = await db.prepare('SELECT ArtistID FROM Artist WHERE Alias = ?').get(ArtistAlias)?.ArtistID;
    
        if(devId != undefined){
            return res.status(400).json({ error: 'Developer already exists' });
        } else if(DeveloperAlias != ""){
            const sql = 'INSERT INTO Developer (Alias) VALUES (?)';
            await db.prepare(sql).run(DeveloperAlias);

            res.json({ ok: true });
        }

        if(artistId != undefined){
            return res.status(400).json({ error: 'Artist already exists' });
        } else if (ArtistAlias != "") {
            const sql = 'INSERT INTO Artist (Alias) VALUES (?)';
            await db.prepare(sql).run(ArtistAlias);

            res.json({ ok: true });
        }
});


router.post('/devGameForm', async (req, res) => {
        const { GameTitle, TracksInOST, ReleaseDate, DeveloperAlias} = req.body;

        const devId = await db.prepare('SELECT DevID FROM Developer WHERE Alias = ?').get(DeveloperAlias)?.DevID;
        const gameId = await db.prepare('SELECT GameID FROM Game WHERE GameTitle = ?').get(GameTitle)?.GameID;   

        if(devId === undefined){
            return res.status(400).json({ error: 'Developer not found' });
        } else if (gameId != undefined) {
            return res.status(400).json({ error: 'Game already exists' });
        } else {
            const sql = 'INSERT INTO Game (GameTitle, TracksInOST, Developer, ReleaseDate) VALUES (?, ?, ?, ?)';
            await db.prepare(sql).run(GameTitle, TracksInOST, devId, ReleaseDate);

            res.json({ ok: true });
        }
 });

 router.post('/devTrackForm', async (req, res) => {
    try {
        const { TrackTitle, GameTitle, ArtistAlias, TrackLength, ReleaseYear} = req.body;

        const artistId = await db.prepare('SELECT ArtistID FROM Artist WHERE Alias = ?').get(ArtistAlias)?.ArtistID;
        const gameId = await db.prepare('SELECT GameID FROM Game WHERE GameTitle = ?').get(GameTitle)?.GameID;   
        const FilePath = "Unavailable"; // temporary fix

        if(artistId === undefined){
            return res.status(400).json({ error: 'Artist not found' });
        } else if (gameId === undefined) {
            return res.status(400).json({ error: 'Game not found' });
        } else {
            const sql = 'INSERT INTO Track (TrackTitle, GameTitle, Artist, TrackLength, ReleaseYear, FilePath, UploadedBy) VALUES (?, ?, ?, ?, ?, ?, ?)';
            await db.prepare(sql).run(TrackTitle, gameId, artistId, TrackLength, ReleaseYear, FilePath, req.session.userId);

            res.json({ ok: true });
        }

        } catch (err) {
        console.error('devTrackForm error:', err);
        res.status(500).json({ error: err.message });
    }
 });

 router.post('/devDeletingTrackForm', async (req, res) => {
        const { TrackID} = req.body;

        const uploadedID = await db.prepare('SELECT UploadedBy FROM Track WHERE TrackID = ?').get(TrackID)?.UploadedBy;
        
    
        if(uploadedID != req.session.userId){
            return res.status(400).json({ error: 'You cannot delete this track' });
        } else {
            const sql = 'DELETE FROM Track WHERE TrackID = ?';
            await db.prepare(sql).run(TrackID);

            res.json({ ok: true });
        }
});







module.exports = router;