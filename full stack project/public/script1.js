// ================= SMOOTH SCROLL =================
document.addEventListener('DOMContentLoaded', function () {
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  checkLoginStatus(); // check user on every page load
});


// ================= SIGNUP =================
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let pass = document.getElementById("password").value;
    let confirm = document.getElementById("confirm").value;

    if (name == "" || email == "" || pass == "") {
      alert("All fields required");
      return;
    }

    if (pass.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    if (pass !== confirm) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await fetch("/signup"
, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password: pass })
      });

      const data = await response.json();

      if (data.success) {
        alert("Signup successful!");
        
        // auto login after signup
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        window.location.href = "index.html";
      } else {
        alert(data.message || "Signup failed");
      }

    } catch (error) {
      console.error(error);
      alert("Server error");
    }
  });
}


// ================= LOGIN =================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    let email = document.getElementById("loginEmail").value;
    let pass = document.getElementById("loginPassword").value;

    if (!email || !pass) {
      alert("Please enter email and password");
      return;
    }

    try {
      const res = await fetch("/login"
, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        alert("Login successful!");
        window.location.href = "index.html";
      } else {
        alert(data.message || "Invalid credentials");
      }

    } catch (error) {
      console.error(error);
      alert("Server error");
    }
  });
}



// ================= CHECK LOGIN STATUS =================
function checkLoginStatus() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (token && user) {
    showUserUI(user);
  }
}


// ================= SHOW USER IN NAVBAR =================
function showUserUI(user) {
  const signupNav = document.getElementById("signupNav");
  const loginNav = document.getElementById("loginNav");

  if (signupNav) signupNav.style.display = "none";
  if (loginNav) loginNav.style.display = "none";

  // create profile if not exists
  let nav = document.querySelector(".nav-links");

  if (nav && !document.getElementById("profileNav")) {
    const li = document.createElement("li");
    li.id = "profileNav";
    li.innerHTML = `👤 ${user.name}`;
    nav.appendChild(li);

    const logout = document.createElement("li");
    logout.innerHTML = `<a href="#" onclick="logout()">Logout</a>`;
    nav.appendChild(logout);
  }
}



// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  alert("Logged out");
  window.location.href = "login.html";
}
