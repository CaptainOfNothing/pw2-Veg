<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Catalogue</title>
		<meta http-equiv="X-UA-Compatible" content="IE=edge">
	    <link rel="stylesheet" href="/public/stylesheets/style.css">
        <meta name="description" content="Homepage of OST Catalogue">
        <meta name="author" content="VT">

		<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-1BmE4kWBq78iYhFldvKuhfTAU6auU8tT94WrHftjDbrCEXSU1oBoqyl2QvZ6jIW3" crossorigin="anonymous">
    </head>

    <body>
        <div class="menu" id="top">
			<div class="button"><a href="/index.html">Homepage</a></div>
			<div class="button"><a href="http://localhost:3000/public/pages/catalogue.php">Catalogue</a></div>
			<div class="button"><a href="/public/pages/about.html">About</a></div>
			<div class="button"><a href="/private/pages/admin.html">Admin</a></div>
			<button class="open-button-login" onclick="openForm()">Log in</button>
				<div class="form-popup-login" id="myForm">
				<form id="loginForm" class="form-container-login">
					<h1>Login</h1>

					<label for="username"><b>Username</b></label>
					<input type="text" id="loginusername" placeholder="Enter Username" name="user" required>

					<label for="password"><b>Password</b></label>
					<input type="password" id="loginpassword" placeholder="Enter Password" name="psw" required>
					<p id="loginmessage"></p>

					<button type="submit" class="btn">Login</button>
					<button type="button" class="btn cancel" onclick="closeForm()">Close</button>
                    <button type="button" class="btn"><a href="/public/pages/devreg.html">Register to become a developer here!</a></button>
				</form>
				</div>

				<script>
				function openForm() {
				document.getElementById("myForm").style.display = "block";
				}

				function closeForm() {
				document.getElementById("myForm").style.display = "none";
				}
				</script>
		</div>

		<h1>Here is the list of soundtracks. Enjoy to your heart's content!</h1>

		<div class="tablecontainer">
			<table>
				<thead>
					<tr>
						<th>TrackID</th>
						<th>Track Title</th>
						<th>Game Title</th>
						<th>Artist</th>
						<th>Track Length</th>
						<th>Release Year</th>
						<th>File Path</th>
						<th>Uploaded By</th>
					</tr>
				</thead>

				<tbody>
					<?php
					$servername = "localhost:3000";
					$username = "";
					$password = "admin";
					$database = "OST_Database";

					$connection = new mysqli($servername, $username, $password, $database);

					if ($connection->connect_error) {
						die("Connection failed: " . $connection->connect_error);
					}

					$sql = "SELECT * FROM Track";
					$result = $connection->query($sql);

					if (!$result) {
						die("Invalid query: " . $connection->error);
					}

					while($row = $sql->fetch_assoc()) {
						echo "<tr>
						<td>" . $row['TrackID'] . "</td>
						<td>" . $row['TrackTitle'] . "</td>
						<td>" . $row['GameTitle'] . "</td>
						<td>" . $row['Artist'] . "</td>
						<td>" . $row['TrackLength'] . "</td>
						<td>" . $row['ReleaseYear'] . "</td>
						<td>" . $row['FilePath'] . "</td>
						<td>" . $row['UploadedBy'] . "</td>
						</tr>";
					}


					?>
				</tbody>
			</table>
		</div>

		<div class="footer_container">
			<footer>
				<p>Copyright VEG 2026</p>
				<p>Contact: <a href=mailto:infor@cr.vu.lt>infor@cr.vu.lt</a></p>
				<p><a href="#top" style="color:black">Back to top</a></p>
			</footer>
		</div>
		<script src="/public/javascript/auth.js"></script>
    </body>
</html>