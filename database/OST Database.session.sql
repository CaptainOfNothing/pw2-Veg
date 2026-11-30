CREATE VIEW GuestUserTrackView AS
SELECT 
	Track.TrackTitle AS Track,
    	Game.GameTitle AS Game,
    	Artist.Alias AS Artist,
    	Track.TrackLength AS "Track Length",
    	Track.ReleaseYear AS "Release Year",
    	Track.FilePath AS Radio
FROM Track
	INNER JOIN Game ON Game.GameID = Track.GameTitle
	INNER JOIN Artist ON Artist.ArtistID = Track.Artist;


CREATE VIEW SoundtrackLengthView (GameTitle,Length) AS
SELECT
	Game.GameTitle AS Game,
    printf('%d:%02d:%02d',
        SUM(TrackLength) / 3600,
    	SUM(TrackLength) / 60,
        SUM(TrackLength) % 60)
    
    
FROM Track
	INNER JOIN Game ON Game.GameID = Track.GameTitle
GROUP BY
	Game.GameTitle;


CREATE VIEW TracksMissingFromCatalogue (Game, TotalTracks, TracksInCatalogue) AS
SELECT
	Game.GameTitle AS Game,
    	Game.TracksInOST AS "Total Tracks in OST",
    	COUNT()
FROM Track
	INNER JOIN Game ON Track.GameTitle = Game.GameID
	GROUP BY Track.GameTitle;
