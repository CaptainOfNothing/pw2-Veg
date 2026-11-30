const path = require('path');
const {Database} = require('node:sqlite');

const db = new Database(path.join(__dirname, 'OST_Database.db'));
db.execute('PRAGMA foreign_keys = ON;');
module.exports = db;