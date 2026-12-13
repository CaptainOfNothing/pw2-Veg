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

These set up instructions are intended for Linux devices, more specifically the Ubuntu distro. If you are on another OS, you will need to find an equivalent for most terminal commands.

Apache2 server and PHP instructions:
Since this project uses phpLiteAdmin (a no longer suported and deprecated tool) we will need an older version of PHP installed than what default Ubuntu repos come with. 

To install the right version of PHP and Apache module run these commands:
    sudo apt install software-properties-common
    sudo add-apt-repository ppa:ondrej/php
    sudo apt update
    sudo apt install apache2 php7.4 libapache2-mod-php7.4 php7.4-sqlite3

To make sure that the SQLite extensions installed, run:
    php -m | grep -i sqlite

It should output pdo_sqlite and sqlite3.

Run php -v to make sure that the PHP version is 7.4.33 (or atleast 7.4), if you have multiple PHP versions installed, you can make Apache use 7.4 by running these commands:
    sudo update-alternatives --set php /usr/bin/php7.4
    sudo a2dismod php*.* // Enter the php version that Apache is using currently.
    sudo a2enmod php7.4
    sudo systemctl restart apache2

Now youll need to change the file paths inside Apache's configuration files and phpLiteAdmin.php and update their permisions.
Start with phpLiteAdmin.php. Find the project folder on your machine, go to database and open phpliteadmin.php. Inside find the variable $directory and change it to:
    $directory = '/Path to folder/pw2-Veg/database';

Some lines underneath you will see the database array declaration, inside it also change the filepath of the database file.
    $databases = array(
        array(
            'path'=> '/Path to folder/pw2-Veg/database/OST_Database.db',
            'name'=> 'OST_Database'
        )
    );

If you want to, you can change the phpLiteAdmin's password by changing the value of the $password variable.

Next run sudo nano /etc/apache2/apache2.conf and scroll down until you find these 3 blocks:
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

Underneath them add these 2 blocks with the full pw2-Veg folder file path, it should look something like this:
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

Save with Ctrl+O then "Enter" and to exit "Ctrl+X"

Also run sudo nano /etc/apache2/sites-available/000-default.conf and look for 'DocumentRoot', the line should look something like this:
DocumentRoot /var/www/html

Change it to:
DocumentRoot /Path to folder/pw2-Veg

Save with Ctrl+O then "Enter" and to exit "Ctrl+X"

Apache needs to be able to read the project files so run:
    sudo chgrp -R www-data /Path to folder/pw2-Veg
    sudo chmod -R g+rX,o-rwx /Path to folder/pw2-Veg
    sudo chown -R www-data:www-data /Path to folder/pw2-Veg/database

Verify permissions with:
    ls -l /Path to folder/pw2-Veg
    sudo -u www-data ls /Path to folder/pw2-Veg

The group column should be www-data and the second command should list the file without 'Permission denied'. Make sure that every parent folder allows others to enter it, you can check with:
    namei -l /Path to folder/pw2-Veg

Run the following commands:
    sudo apache2ctl configtest
    systemctl restart apache2

apache2ctl configtest checks the syntax and if it outputs 'Syntax OK' means the syntax is valid.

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

