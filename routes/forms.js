const express = require('express');
const router = express.Router();
const db = require('../database/db');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');
const trackUploadDir = 'database/tracks';
const fs = require('fs');

const trackStorage = multer.diskStorage({
    destination: trackUploadDir,

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, crypto.randomUUID() + ext);
    }
});

const upload = multer({
    storage: trackStorage,
    limits:{fileSize: 50*1024*1024}

})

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


 router.post('/devTrackForm', upload.single('file'), async (req, res) => {
        const { TrackTitle, GameTitle, ArtistAlias, TrackLength, ReleaseYear} = req.body;

        const artistId = await db.prepare('SELECT ArtistID FROM Artist WHERE Alias = ?').get(ArtistAlias)?.ArtistID;
        const gameId = await db.prepare('SELECT GameID FROM Game WHERE GameTitle = ?').get(GameTitle)?.GameID;   
        
        let FilePath = "Unavailable";
        if(req.file) FilePath = req.file.path;

        if(artistId === undefined){
            return res.status(400).json({ error: 'Artist not found' });
        } else if (gameId === undefined) {
            return res.status(400).json({ error: 'Game not found' });
        } else {
            console.log('req.file:', req.file, '| FilePath:', FilePath);
            const sql = 'INSERT INTO Track (TrackTitle, GameTitle, Artist, TrackLength, ReleaseYear, FilePath, UploadedBy) VALUES (?, ?, ?, ?, ?, ?, ?)';
            await db.prepare(sql).run(TrackTitle, gameId, artistId, TrackLength, ReleaseYear, FilePath, req.session.userId);

            res.json({ ok: true });
        }
 });

 //this route is atrocious and I'm sorry to whoever has to read it.
 router.post('/devEditingForm', async (req, res) => {
    try{
        const { TrackID, TrackTitle, GameTitle, ArtistAlias, TrackLength, ReleaseYear} = req.body;
        let tempTrackTitle, tempGameId, tempArtistId, tempTrackLength, tempReleaseYear;


        const prevTrackTitle = await db.prepare('SELECT TrackTitle FROM Track WHERE TrackID = ?').get(TrackID)?.TrackTitle;
        const prevGameId = await db.prepare('SELECT GameTitle FROM Track WHERE TrackID = ?').get(TrackID)?.GameTitle;
        const prevArtistId = await db.prepare('SELECT Artist FROM Track WHERE TrackID = ?').get(TrackID)?.Artist;
        const prevTrackLength = await db.prepare('SELECT TrackLength FROM Track WHERE TrackID = ?').get(TrackID)?.TrackLength;
        const prevReleaseYear = await db.prepare('SELECT ReleaseYear FROM Track WHERE TrackID = ?').get(TrackID)?.ReleaseYear;
        
        const newGameId = await db.prepare('SELECT GameID FROM Game WHERE GameTitle = ?').get(GameTitle)?.GameID;
        const newArtistId = await db.prepare('SELECT ArtistID FROM Artist WHERE Alias = ?').get(ArtistAlias)?.ArtistID;
       
        const filePath = await db.prepare('SELECT FilePath FROM Track WHERE TrackID = ?').get(TrackID)?.FilePath;   
        const uploadedID = await db.prepare('SELECT UploadedBy FROM Track WHERE TrackID = ?').get(TrackID)?.UploadedBy;

        if (prevTrackTitle === undefined || filePath === undefined) {
            return res.status(400).json({ error: 'Track not found' });
        }else if(uploadedID != req.session.userId){
            return res.status(400).json({ error: 'You cannot edit this track' });
        } else if(prevArtistId === undefined || newArtistId === undefined) {
            return res.status(400).json({ error: 'Artist not found' });
        } else if (prevGameId === undefined || newGameId === undefined) {
            return res.status(400).json({ error: 'Game not found' });
        } else {

            if(prevTrackTitle != TrackTitle ) tempTrackTitle = TrackTitle;
            else tempTrackTitle = prevTrackTitle;

            if(prevGameId != newGameId ) tempGameId = newGameId;
            else tempGameId = prevGameId;
            
            if(prevArtistId != newArtistId ) tempArtistId = newArtistId;
            else tempArtistId = prevArtistId;

            if(prevTrackLength != TrackLength ) tempTrackLength = TrackLength;
            else tempTrackLength = prevTrackLength;

            if(prevReleaseYear != ReleaseYear ) tempReleaseYear = ReleaseYear;
            else tempReleaseYear = prevReleaseYear;

            const sql = 'UPDATE Track SET TrackTitle = ?, GameTitle = ?, Artist = ?, TrackLength = ?, ReleaseYear = ? WHERE rowid = ? AND UploadedBy = ?';
            await db.prepare(sql).run(tempTrackTitle, tempGameId, tempArtistId, tempTrackLength, tempReleaseYear, TrackID, req.session.userId);

            res.json({ ok: true });
            
        } 
    } catch (err) {
    console.error(err);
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

 router.post('/devExportForm', async (req, res) => {
       
    const rows = await db.prepare(`
      SELECT 
             Track.TrackID,
             Track.TrackTitle  AS Track,
             Game.GameTitle    AS Game,
             Artist.Alias      AS Artist,
             Developer.Alias   AS Developer
      FROM Track
      INNER JOIN Game ON Game.GameID = Track.GameTitle
      INNER JOIN Artist ON Artist.ArtistID = Track.Artist
      INNER JOIN Developer ON Game.Developer = Developer.DevID
      WHERE Track.UploadedBy = ?
    `).all(req.session.userId);


    let csvContent ='TrackID,Track,Game,Artist,Developer\n';
    rows.forEach(record => {
        csvContent += `${record.TrackID},${record.Track},${record.Game},${record.Artist},${record.Developer}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="tracks.csv"');

    res.send(csvContent);

});

module.exports = router;