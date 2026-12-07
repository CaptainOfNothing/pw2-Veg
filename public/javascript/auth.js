document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("loginForm");

    const message = document.getElementById("loginmessage");
    
    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        
        const username = document.getElementById("loginusername").value;
        const password = document.getElementById("loginpassword").value;

        try{
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            const dialog = document.getElementById("2fa");

            if (response.ok && data.mfaRequired) {
                if(typeof closeform === "function") closeform();
                if(data.setup){
                    const qrImage = document.getElementById("2faqrcode");
                    qrImage.src = data.qr;
                    document.getElementById("2fasetup").style.display = "";
                }else{
                    document.getElementById("2fasetup").style.display = "none";
                }
                dialog.showModal();
                }else if(message){
                message.textContent = data.error || "Login failed";
                }
        }catch (err) {
            console.error(err);
            if (message) message.textContent = 'Could not reach the server';
        }
    });

    const verifyForm = document.getElementById("2faForm");
    verifyForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const code = document.getElementById("2facode").value;
        const message = document.getElementById("2famessage");
        try{
            const response = await fetch("/api/login/verify", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });
            const data = await response.json();
            if (response.ok && data.authenticated) {
                window.location.reload();
            }else if(message){
                message.textContent = data.error || "Invalid 2FA code";
            }
        }catch (err) {
            console.error(err);
            if (message) message.textContent = 'Could not reach the server';
        }
    });

    const logoutBtn = document.getElementById("Lbtn");
    const dashboardLink = document.getElementById("Link");
    if (logoutBtn || dashboardLink) {
        fetch("/api/profile")
            .then(async(res) => {
                if(!res.ok) return;
                const {user} = await res.json();

                if(logoutBtn) {
                    logoutBtn.textContent = "Logout";
                    logoutBtn.removeAttribute("onclick");
                    logoutBtn.addEventListener("click", async function () {
                        await fetch("/api/logout", { method: "POST" });
                        window.location.reload();
                    });
                }

                if(dashboardLink && (user.Role === "admin" || user.Role === "dev")) {
                    dashboardLink.textContent = user.Role === "admin" ? "Admin" : "Developer";
                    dashboardLink.style.display = "";
                }
            });
    }

});

