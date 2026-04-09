// SMOOTH SCROLL FOR NAVIGATION
document.addEventListener('DOMContentLoaded', function() {
  // Smooth scroll for anchor links
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
});

// SIGNUP VALIDATION
const signupForm = document.getElementById("signupForm");

if(signupForm){
signupForm.addEventListener("submit", async (e)=>{
e.preventDefault();

let name = document.getElementById("name").value;
let email = document.getElementById("email").value;
let pass = document.getElementById("password").value;
let confirm = document.getElementById("confirm").value;

if(name=="" || email=="" || pass==""){
alert("All fields required");
return;
}

if(pass.length < 6){
alert("Password must be at least 6 characters");
return;
}

if(pass !== confirm){
alert("Passwords do not match");
return;
}

try {
  // SEND DATA TO BACKEND
  const response = await fetch("http://localhost:5000/signup",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({name,email,pass})
  });

  const data = await response.json();

  if(data.success) {
    alert("Signup successful! Please login.");
    window.location.href = "login.html";
  } else {
    alert(data.message || "Signup failed");
  }
} catch (error) {
  console.error("Signup error:", error);
  alert("Error connecting to server. Please try again.");
}
});
}

// LOGIN VALIDATION
const loginForm = document.getElementById("loginForm");

if(loginForm){
loginForm.addEventListener("submit", async (e)=>{
e.preventDefault();

let email = document.getElementById("loginEmail").value;
let pass = document.getElementById("loginPassword").value;

if(!email || !pass) {
  alert("Please enter both email and password");
  return;
}

try {
  const res = await fetch("http://localhost:5000/login",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({email,pass})
  });

  const data = await res.json();

  if(data.success){
    // Store JWT token in localStorage
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    alert("Login successful!");
    window.location.href = "dashboard.html";
  } else {
    alert(data.message || "Invalid credentials");
  }
} catch (error) {
  console.error("Login error:", error);
  alert("Error connecting to server. Please try again.");
}
});
}
