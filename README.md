Our project title is Veg, the purpose of this project is to make a website where users could listen and enjoy to our favourite game soundtracks.
VT responsible for design, frontend, report, finding how to connect PHP with website, database testing, catalogue sorting function and search.
GG responsible for backend, database creation and testing, ERD creation, report, frontend.
EP responsible for backend, authentication, database testing, ERD creation and report.
The tools that were used for this project: HTML, CSS, JavaScript, SQLite, phpLiteAdmin, VS Code, bcrypt, Apache, Express, Github, Node.js, VS Code extensions(SQLTools), XAMPP, VU Hosting, LucidChart, php 7.4.33, otplib, qrcode,  other node modules(express-session, pm2, express-rate-limit, dotenv, router, path, node:sqlite)
VU Hosting was used for this work https://hosting.knf.vu.lt/login and our chosen domain: https://ost-database.knf-hosting.lt/
Guest users can only browse and listen through the catalogue. If a developer wants to upload their own track, first they have to register or if they already have an account, login. After registering, an admin has to either approve the account or reject it. If the account was approved, the developer can login and unlock another page called "Developer", where he can add, edit or delete his own tracks. Admin has the control of the website through phpLiteAdmin. After logging in, admin unlocks their own page as well with a link to phpLiteAdmin, where they can edit and delete any table that exists on the database.
There are a few limitations in our work:
    -	The developer role user can only update and delete track records.
    -	If an admin role user decides to upload a track into the website, they have to do so manually through the phpLiteAdmin tool.

JavaScript instructions:
The backend files ("app.js", "routes/actions.js") are done with Express and the browser script is in ("public/js/auth.js"). These files contain server setup, login with two-factor authentication, logout, role access. "database/db.js" is used to open the SQLite database and ".env" are secrets and settings.
    The project is based on Apache server, so first Apache must be set up.
    In the project folder, install the dependencies with npm install.
    .env file is required so if its not there, create a file in the project root and in the .env file these lines:
        SESSION_SECRET=(generate it with command node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
        NODE_ENV=production
        COOKIE_SECURE=true(false if the site is HTTP)
        PORT=3001
    To test it run the command: node app.js and it should show "Server is running on port 3001" to stop it Ctrl+C.
    To make it run permanently, that is done with pm2 library:
        npm install -g pm2
        pm2 start app.js --name (the name of your app/project)
        pm2 save
        pm2 startup
    If user makes any changes in any of the js file, a restart is required:
        pm2 restart app.js
    Since in this project Express only listens on specific port, some configurations must be made in Apache to forward everything unbder "/api" to Express.
        Enable the required Apache modules: sudo a2enmod proxy proxy_http headers
        Find the active configuration file:  ls /etc/apache2/sites-enabled/
        The file is usually called "000-default.conf".
        Open the file to edit it: sudo nano /etc/apache2/sites-available/000-default.conf (if it has a different name open that one)
        Scroll to the end of the file and paste these lines before the closing of "</VirtualHost>" line:
            ProxyPreserveHost On
            ProxyPass /api http://127.0.0.1:3001/api
            ProxyPassReverse /api http://127.0.0.1:3001/api

            RedirectMatch 404 ^/(routes|node_modules|private|src|tests|docs|\.git|\.vscode)(/|$)
            <FilesMatch "^(\.env|app\.js|package(-lock)?\.json)$">
                Require all denied
            </FilesMatch>
            (the redirect lines are required to block users accesing the .env files and other source files, the command might be different if the project has a different structure)
        Save with Ctrl+O then "Enter" and to exit "Ctrl+X"
    To check if there are no errors: 
        sudo apache2ctl configtest
        It must print "Syntax OK"
    At last restart Apache:
        sudo systemctl restart apache2
    The user can check if the block is working by entering one of the blocked pages url.
Error messages:
    "Route not found"(500) after a change, the user forgot to restart Express(pm2 restart app.js)
    "Could not reach server"(500) Express is turned off, to turn it back on(either node app.js or with pm2 start app.js)
Other error messages are basic errors, all of them have status codes:
    400 - the input is missing, invalid or there is no login in progress.
    401 - the user is not logged in or the filled in fields are wrong.
    403 - the user is logged in but based on their role access they are not allowed in that page.
    500 - server error, some kind of error occured inside the server.

