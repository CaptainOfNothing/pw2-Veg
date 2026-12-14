## Project title and purpose:
Our project title is Veg, the purpose of this project is to make a website where users could listen and enjoy to our favourite game soundtracks.

## Responsibility summary:
VT responsible for design, frontend, report, finding how to connect PHP with website, database testing, catalogue sorting function and search.
GG responsible for backend, database creation and testing, ERD creation, report, frontend.
EP responsible for backend, authentication, database testing, ERD creation and report.

## Technology stack:
The tools that were used for this project: HTML, CSS, JavaScript, SQLite, phpLiteAdmin, VS Code, bcrypt, Apache, Express, Github, Node.js, VS Code extensions(SQLTools), XAMPP, VU Hosting, LucidChart, php 7.4.33, otplib, qrcode,  other node modules(express-session, pm2, express-rate-limit, dotenv, router, path, node:sqlite)

[VU Hosting](https://hosting.knf.vu.lt/login) was used for this work and our chosen domain: https://ost-database.knf-hosting.lt/

## Main features, permission levels, limitations:
Guest users can only browse and listen through the catalogue. If a developer wants to upload their own track, first they have to register or if they already have an account, login. After registering, an admin has to either approve the account or reject it. If the account was approved, the developer can login and unlock another page called "Developer", where he can add, edit or delete his own tracks. Admin has the control of the website through phpLiteAdmin. After logging in, admin unlocks their own page as well with a link to phpLiteAdmin, where they can edit and delete any table that exists on the database.

There are a few limitations in our work: 
```
    -	The developer role user can only update and delete track records. 
    -	If an admin role user decides to upload a track into the website, they have to do so manually through the phpLiteAdmin tool. 
    -   Developer form email input does not do anything. 
    -   If a track that has a playable file is deleted from the database, the file must be removed from the server manually by an admin.
    -	In the Catalogue page the sorting of the Track Length column is bugged. 
```

## Instalation & configuration instructions:

These set up instructions are intended for Linux devices, more specifically the Ubuntu distro. If you are on another OS, or distro you will need to find an equivalent for most terminal commands.

### Apache2 server and PHP instructions:
Since this project uses phpLiteAdmin (a no longer suported and deprecated tool) we will need an older version of PHP installed than what default Ubuntu repos come with. </br>

To install the right version of PHP and Apache module run these commands:
```
    sudo apt install software-properties-common
    sudo add-apt-repository ppa:ondrej/php
    sudo apt update
    sudo apt install apache2 php7.4 libapache2-mod-php7.4 php7.4-sqlite3
```

To make sure that the SQLite extensions installed, run: `php -m | grep -i sqlite`

It should output pdo_sqlite and sqlite3.

Run php -v to make sure that the PHP version is 7.4.33 (or atleast 7.4), if you have multiple PHP versions installed, you can make Apache use 7.4 by running these commands:
```
    sudo update-alternatives --set php /usr/bin/php7.4
    sudo a2dismod php*.* // Enter the php version that Apache is using currently.
    sudo a2enmod php7.4
    sudo systemctl restart apache2
```

Now youll need to change the file paths inside Apache's configuration files and phpLiteAdmin.php and update their permisions.</br>
Start with phpLiteAdmin.php. Find the project folder on your machine, go to database and open phpliteadmin.php. Inside find the variable $directory and change it to:
```    
$directory = '/Path to folder/pw2-Veg/database';
```

Some lines underneath you will see the database array declaration, inside it also change the filepath of the database file.
```
    $databases = array(
        array(
            'path'=> '/Path to folder/pw2-Veg/database/OST_Database.db',
            'name'=> 'OST_Database'
        )
    );
```

If you want to, you can change the phpLiteAdmin's password by changing the value of the $password variable.

Next run sudo nano /etc/apache2/apache2.conf and scroll down until you find these 3 blocks:
```
<Directory / >
    Options FollowSymLinks
    AllowOverride None
    Require all denied
</Directory>

<Directory /usr/share>
    AllowOverride None
    Require all granted
</Directory>

<Directory /var/www/>
    Options Indexes FollowSymLinks
    AllowOverride None
    Require all granted
</Directory>
```

Underneath them add these 2 blocks with the full pw2-Veg folder file path, it should look something like this: 
```
<Directory /Path to folder/pw2-Veg>
    Options Indexes FollowSymLinks
    AllowOverride Filelnfo
    Require all granted
</Directory>

<Directory /Path to folder/pw2-Veg/database>
    Require all granted
    <Fi1esMatch " \. (sqlite|sq1ite3|db|sql)$">
        Require all denied
    </Fi1esMatch>
</Directory>
```
Save with Ctrl+O then "Enter" and to exit "Ctrl+X"

Also run 'sudo nano /etc/apache2/sites-available/000-default.conf' and look for 'DocumentRoot', the line should look something like this:
```
DocumentRoot /var/www/html
```

Change it to: 
```
DocumentRoot /Path to folder/pw2-Veg
```
Save with Ctrl+O then "Enter" and to exit "Ctrl+X"

Apache needs to be able to read the project files so run:
```
    sudo chgrp -R www-data /Path to folder/pw2-Veg
    sudo chmod -R g+rX,o-rwx /Path to folder/pw2-Veg
    sudo chown -R www-data:www-data /Path to folder/pw2-Veg/database
```

Verify permissions with:
```
    ls -l /Path to folder/pw2-Veg
    sudo -u www-data ls /Path to folder/pw2-Veg
```

The group column should be www-data and the second command should list the file without 'Permission denied'. Make sure that every parent folder allows others to enter it, you can check with: `namei -l /Path to folder/pw2-Veg`

Run the following commands:
```
    sudo apache2ctl configtest
    systemctl restart apache2
```
apache2ctl configtest checks the syntax and if it outputs 'Syntax OK' means the syntax is valid.

### JavaScript instructions:
The backend files ("app.js", "routes/actions.js") are done with Express and the browser script is in ("public/js/auth.js"). These files contain server setup, login with two-factor authentication, logout, role access. "database/db.js" is used to open the SQLite database and ".env" are secrets and settings.</br>

**_The project is based on Apache server, so first Apache must be set up._**

In the project folder, install the dependencies with `npm install`. </br>
.env file is required so if its not there, create a file in the project root and in the .env file these lines:
```
    SESSION_SECRET=(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
    NODE_ENV=production
    COOKIE_SECURE=true //(false if the site is HTTP)
    PORT=3001
```
To test it run the command: `node app.js` and it should show "Server is running on port 3001" to stop it Ctrl+C.

To make it run permanently, that is done with pm2 library:
```
    npm install -g pm2
    pm2 start app.js --name (the name of your app/project)
    pm2 save
    pm2 startup
```

If user makes any changes in any of the js file, a restart is required: `pm2 restart app.js`

Since in this project Express only listens on specific port, some configurations must be made in Apache to forward everything unbder "/api" to Express.

Enable the required Apache modules: `sudo a2enmod proxy proxy_http headers` </br>
Find the active configuration file:  `ls /etc/apache2/sites-enabled/` </br>
The file is usually called "000-default.conf".

Open the file to edit it: `sudo nano /etc/apache2/sites-available/000-default.conf` (if it has a different name open that one) </br>
Scroll to the end of the file and paste these lines before the closing of `</VirtualHost>` line:
```
    ProxyPreserveHost On
    ProxyPass /api http://127.0.0.1:3001/api
    ProxyPassReverse /api http://127.0.0.1:3001/api

    RedirectMatch 404 ^/(routes|node_modules|private|src|tests|docs|\.git|\.vscode)(/|$)
    <FilesMatch "^(\.env|app\.js|package(-lock)?\.json)$">
        Require all denied
    </FilesMatch>
```
(the redirect lines are required to block users accesing the .env files and other source files, the command might be different if the project has a different structure)

Save with Ctrl+O then "Enter" and to exit "Ctrl+X" </br>
To check if there are no errors: `sudo apache2ctl configtest` It must print "Syntax OK". </br>
At last restart Apache: `sudo systemctl restart apache2` </br>
The user can check if the block is working by entering one of the blocked pages url. 

## Error definitions:

### Error messages:
    "Route not found"(500) after a change, the user forgot to restart Express(pm2 restart app.js)
    "Could not reach server"(500) Express is turned off, to turn it back on(either node app.js or with pm2 start app.js)
### Other error messages are basic errors, all of them have status codes:
    400 - the input is missing, invalid or there is no login in progress.
    401 - the user is not logged in or the filled in fields are wrong.
    403 - the user is logged in but based on their role access they are not allowed in that page.
    500 - server error, some kind of error occured inside the server.

## References:

1.	Cruz, R. S. (2026, November 18). pm2 cheatsheet — commands, logs, restart. Devhints.io Cheatsheets. https://devhints.io/pm2
2.	Balatro OST [WAV] : Luis Clemente : Free download, borrow, and streaming : Internet Archive. (2024, February 20). Internet Archive. https://archive.org/details/balatro-ost
3.	Admin. (2024, October 28). SQLite PHP. SQLite Tutorial. https://www.sqlitetutorial.net/sqlite-php/
4.	SQLite - PHP. (n.d.). https://www.tutorialspoint.com/sqlite/sqlite_php.htm
5.	How to create tabs. (n.d.). W3Schools. https://www.w3schools.com/howto/howto_js_tabs.asp
6.	phpliteadmin / public / wiki / Home — Bitbucket. (n.d.). Bitbucket. https://web.archive.org/web/20250117175334/https:/bitbucket.org/phpliteadmin/public/wiki/Home
7.	GeeksforGeeks. (2025, July 11). How to pass JavaScript variables to PHP ? GeeksforGeeks. https://www.geeksforgeeks.org/php/how-to-pass-javascript-variables-to-php/
8.	PoorLuzer. (2023, September 16). How do I check in SQLite whether a table exists? Stack Overflow. https://stackoverflow.com/questions/1601151/how-do-i-check-in-sqlite-whether-a-table-exists
9.	SQLite Foreign key support. (n.d.). https://www.sqlite.org/foreignkeys.html
10.	Chidlow, D. (2026, December 11). Styling <audio> and <video> with CSS | CSS-Tricks. CSS-Tricks. https://css-tricks.com/styling-audio-video-css/
11.	CREATE TABLE. (n.d.). https://www.sqlite.org/lang_createtable.html
12.	Freij. (2015, April 15). Difference between exec and execute in php. Stack Overflow. https://stackoverflow.com/questions/29657367/difference-between-exec-and-execute-in-php
13.	T.T.T. (n.d.). How to search for a substring in SQLite? Stack Overflow. https://stackoverflow.com/questions/3671761/how-to-search-for-a-substring-in-sqlite
14.	Morris. (2017, January 24). Difference between app.get() or router.get() - ExpressJs. Stack Overflow. https://stackoverflow.com/questions/41836310/difference-between-app-get-or-router-get-expressjs
15.	Admin. (2024, October 27). SQLite Node.Js: Querying data. SQLite Tutorial. https://www.sqlitetutorial.net/sqlite-nodejs/query/
16.	B, Y. (2021, December 1). CRUD Operations with SQLite in Express.js. Java Code Geeks. https://www.javacodegeeks.com/crud-operations-with-sqlite-in-express-js.html
17.	HTML Input Types. (n.d.). W3Schools. https://www.w3schools.com/html/html_form_input_types.asp
18.	freeCodeCamp. (2023, April 4). How to Upload Files with HTML. freeCodeCamp.org. https://www.freecodecamp.org/news/upload-files-with-html/
19.	Johnson, J. (n.d.). Set date input field’s max date to today. Stack Overflow. https://stackoverflow.com/questions/32378590/set-date-input-fields-max-date-to-today
20.	HTML attribute value - HTML | MDN. (2026, October 14). https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date#setting_maximum_and_minimum_dates
21.	HTML attribute value - HTML | MDN. (2026, October 14). https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file#unique_file_type_specifiers
22.	Admin. (2026, November 10). SQLite Delete. SQLite Tutorial. https://www.sqlitetutorial.net/sqlite-delete/
23.	HTML dialog element - HTML | MDN. (2026, November 10). https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#attributes
24.	Kataeva, A. (2024, August 22). How to upload files using JavaScript. Uploadcare Inc. https://uploadcare.com/blog/how-to-upload-files-using-js/
25.	Wikipedia contributors. (2026, December 6). Audio file format. Wikipedia. https://en.wikipedia.org/wiki/Audio_file_format
26.	The Prison MP3 - Machinarium Original Soundtrack & Bonus EP (2009) - Download soundtracks for FREE! (n.d.). https://downloads.khinsider.com/game-soundtracks/album/machinarium-original-soundtrack/10%2520The%2520Prison.mp3
27.	PHP Tutorial. (2021, July 9). PHP PDO Tutorial. https://www.phptutorial.net/php-pdo/
28.	HTML table data cell element - HTML | MDN. (2026, July 14). https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/td
29.	HTML DOM element textContent Property. (n.d.). W3Schools. https://www.w3schools.com/jsref/prop_node_textcontent.asp
30.	GeeksforGeeks. (2025, July 23). NPM dotenv. GeeksforGeeks. https://www.geeksforgeeks.org/node-js/npm-dotenv/
31.	Bcrypt. (2023). Npm. https://www.npmjs.com/package/bcrypt
32.	Express. (2018, October 11). Npm. https://www.npmjs.com/package/express
33.	BuildWithGagan. (2024, November 22). Build a login and registration system using Node.js: A Step-By-Step Guide. DEV Community. https://dev.to/buildwithgagan/build-a-login-and-registration-system-using-nodejs-a-step-by-step-guide-1d0p
34.	O, J. (2024, September 20). Build a Login and Logout API using Express.js (Node.js). DEV Community. https://dev.to/m_josh/build-a-jwt-login-and-logout-system-using-expressjs-nodejs-hd2
35.	Node.js Path Module. (n.d.). W3Schools. https://www.w3schools.com/nodejs/nodejs_path.asp
36.	GeeksforGeeks. (2026, June 3). Node.js path.join() method. GeeksforGeeks. https://www.geeksforgeeks.org/node-js/node-js-path-join-method/
37.	session middleware · Express.js. (n.d.). Express.js. https://expressjs.com/en/resources/middleware/session/
38.	HTML DOM element InnerHTML Property. (n.d.). W3Schools. https://www.w3schools.com/jsref/prop_html_innerhtml.asp
39.	HTML DOM element RemoveAttribute() method. (n.d.). W3Schools. https://www.w3schools.com/jsref/met_element_removeattribute.asp
40.	Sobirov, J. (2025, November 10). How to create QR based 2fa system in Node.js (step-by-step). DEV Community. https://dev.to/jahongir2007/how-to-create-qr-based-2fa-system-in-nodejs-step-by-step-14a6
41.	CSS hide elements. (n.d.). W3Schools. https://www.w3schools.com/css/css_display_hide.asp
42.	Lucky, O. (2024, August 5). How Implement Two-Factor Authentication with Node.JS and otplib. DEV Community. https://dev.to/fortune42/how-implement-two-factor-authentication-with-nodejs-and-otplib-2mlk
43.	Otplib. (2020, January 24). Npm. https://www.npmjs.com/package/otplib
44.	HTML dialog Tag. (n.d.). W3Schools. https://www.w3schools.com/tags/tag_dialog.asp
45.	GitHub - yeojz/otplib: One Time Password (OTP) / 2FA for Node.js and Browser - Supports HOTP, TOTP and Google Authenticator. (n.d.). GitHub. https://github.com/yeojz/otplib
46.	Bennett, L., & Shattered. (2026, June 12). Two-Factor Authentication in Node.js: 11 steps [2026]. Shattered. https://shattered.io/two-factor-authentication-nodejs/
47.	Bradstarart, & Bradstarart. (2023, May 25). Implementing Two-Factor Authentication with NodeJS and otplib. Soshace Digital. https://blog.soshace.com/implementing-two-factor-authentication-with-nodejs-and-otplib/
48.	Alagusundaram. (2025, November 22). How I built a secure MFA login system using node.Js and MongoDB. Medium. https://medium.com/@alagusundaramramesh/how-i-built-a-secure-mfa-login-system-using-node-js-and-mongodb-1eb2b875fec5
49.	Express-rate-limit. (n.d.). Npm. Retrieved December 12, 2026, from https://www.npmjs.com/package/express-rate-limit
50.	Running Node.js Apps with PM2 (Complete Guide) | Better Stack Community. (2026, December 1). https://betterstack.com/community/guides/scaling-nodejs/pm2-guide/
51.	How to create a popup form with CSS. (n.d.). Www.W3schools.Com. Retrieved December 13, 2026, from https://www.w3schools.com/howto/howto_js_popup_form.asp
52.	How to sort a table. (n.d.). Www.W3schools.Com. Retrieved December 13, 2026, from https://www.w3schools.com/howto/howto_js_sort_table.asp
53.	W3Schools. (2019). How to create a search bar. W3schools.Com. https://www.w3schools.com/howto/howto_css_searchbar.asp
54.	CSS forms. (2026). W3Schools. https://www.w3schools.com/css/css_forms.asp
55.	How can I arrange an image and text in a flex row? (2022, March 18). Stack Overflow. https://stackoverflow.com/questions/71532879/how-can-i-arrange-an-image-and-text-in-a-flex-row
56.	BoostMyTool. (2022, January 29). Fill HTML table from MySQL database using PHP | display MySQL data in HTML table. YouTube. https://www.youtube.com/watch?v=pdsfCLtNqus
57.	Using sqlite efficiently with php. (2010, December 5). Stack Overflow. https://stackoverflow.com/questions/4362101/using-sqlite-efficiently-with-php?__cf_chl_tk=CtEIzH554rZpPxA6FXO55nJqHRam4TT7trtqF9pSy9nUvmQh0wbqQzK2HOZL_41ajyTxgCBulpQE4iWi-HT4aPEHxEnQJpfOMAy6_Sk_vsHcGmEe7Ex2V-efnGAyPZ1N2ucUNYnx2NEOYNDzvyRTQRALJf3sx9JtIvU
58.	W3Schools.com. (n.d.). W3Schools. https://www.w3schools.com/tags/att_input_type_checkbox.asp
59.	W3Schools.com. (n.d.). W3Schools. https://www.w3schools.com/tags/att_input_value.asp
60.	Express File Downloads | Compile n run. (n.d.). Compile N Run. https://compile-n-run.pages.dev/docs/framework/express/express-file-handling/express-file-downloads/
61.	Wilson. (n.d.). How to determine which checkboxes are checked in an HTML form? Stack Overflow. https://stackoverflow.com/questions/10051265/how-to-determine-which-checkboxes-are-checked-in-an-html-form
62.	Damjanantevski. (2025, October 21). How to save a file in JavaScript? Cloudinary Blog. https://cloudinary.com/blog/questions/how-to-save-a-file-in-javascript

## AI declaration:

No artificial intelligence tools were used to write this report. However, artificial intelligence tools (such as Claude and Google) were used to debug code.
