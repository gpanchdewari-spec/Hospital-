

// DOM Elements
const mobileMenu = document.getElementById('mobile-menu');
const navMenu = document.querySelector('.nav-menu');
const themeToggle = document.getElementById('themeToggle');
const navbar = document.getElementById('navbar');
const loader = document.getElementById('loader');
const backToTop = document.getElementById('backToTop');
const aiChatTrigger = document.querySelector('.ai-chat-trigger');
const aiChatbot = document.getElementById('aiChatbot');
const closeChat = document.getElementById('closeChat');
const chatInput = document.getElementById('chatInput');
const sendMessage = document.getElementById('sendMessage');
const chatMessages = document.getElementById('chatMessages');
const typingIndicator = document.getElementById('typingIndicator');
const appointmentForm = document.getElementById('appointmentForm');
const successModal = document.getElementById('successModal');
const closeModal = document.getElementById('closeModal');

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initScrollAnimations();
    initNavbar();
    initAppointmentForm();
    initChatbot();
    hideLoader();
});

// Theme Toggle
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggle(savedTheme);
}

themeToggle.addEventListener('click', function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggle(newTheme);
});

function updateThemeToggle(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Navbar
function initNavbar() {
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.backdropFilter = 'blur(25px)';
            navbar.style.boxShadow = 'var(--shadow)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(20px)';
            navbar.style.boxShadow = 'none';
        }
    });
}

// Mobile Menu Toggle
mobileMenu.addEventListener('click', function() {
    navMenu.classList.toggle('active');
    mobileMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        mobileMenu.classList.remove('active');
    });
});

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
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

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-slide-up, .animate-fade-in').forEach(el => {
        observer.observe(el);
    });
}

// Back to Top
window.addEventListener('scroll', function() {
    if (window.scrollY > 300) {
        backToTop.classList.add('show');
    } else {
        backToTop.classList.remove('show');
    }
});

backToTop.addEventListener('click', function() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Appointment Form
function initAppointmentForm() {
    if (!appointmentForm) return;

    const loggedInUser = localStorage.getItem("userLoggedIn");
    const userEmail = localStorage.getItem("userEmail");

    const emailInput = document.getElementById("email");

    // Auto-fill patient email if logged in
    if (loggedInUser === "true" && userEmail && emailInput) {
        emailInput.value = userEmail;
        emailInput.readOnly = true;
    }

    appointmentForm.addEventListener("submit", async function(e) {
        e.preventDefault();

        const userLoggedIn = localStorage.getItem("userLoggedIn");
        const userEmail = localStorage.getItem("userEmail");

        if (userLoggedIn !== "true" || !userEmail) {
            alert("Please login before booking appointment");
            window.location.href = "user-login.html";
            return;
        }

        const submitBtn = appointmentForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';
        submitBtn.disabled = true;

        const name = document.getElementById("name").value;
        const email = userEmail;
        const phone = document.getElementById("phone").value;
        const date = document.getElementById("date").value;
        const doctor = document.getElementById("doctor").value;

        try {
            const res = await fetch("http://localhost:5000/appointment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, phone, date, doctor })
            });

            const data = await res.json();

            console.log("Response:", data);

            appointmentForm.reset();

            if (emailInput) {
                emailInput.value = userEmail;
                emailInput.readOnly = true;
            }

            successModal.classList.add("active");

        } catch (error) {
            console.error("Appointment error:", error);
            alert("Something went wrong while booking appointment");
        }

        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}


closeModal.addEventListener('click', function() {
    successModal.classList.remove('active');
});

// AI Chatbot
function initChatbot() {
    // Open chatbot
    aiChatTrigger.addEventListener('click', function() {
        aiChatbot.classList.add('active');
        chatInput.focus();
    });

    // Close chatbot
    closeChat.addEventListener('click', function() {
        aiChatbot.classList.remove('active');
    });

    // Close on outside click
    document.addEventListener('click', function(e) {
        if (!aiChatbot.contains(e.target) && !aiChatTrigger.contains(e.target)) {
            aiChatbot.classList.remove('active');
        }
    });

    // Send message
    function sendMessageHandler() {
        const message = chatInput.value.trim();
        if (!message) return;

        // Add user message
        addMessage(message, 'user');
        chatInput.value = '';

        // Show typing indicator
        showTypingIndicator();

        // Get AI response
        getAIResponse(message);
    }

    sendMessage.addEventListener('click', sendMessageHandler);
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessageHandler();
        }
    });
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    typingIndicator.classList.add('active');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    typingIndicator.classList.remove('active');
}

async function getAIResponse(userMessage) {
    try {
        const response = await fetch("http://localhost:5000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: userMessage
            })
        });

        const data = await response.json();

        hideTypingIndicator();

        if (!response.ok) {
            addMessage(data.error || "AI assistant error. Please try again.", "ai");
            return;
        }

        addMessage(data.reply, "ai");

    } catch (error) {
        hideTypingIndicator();
        console.error("Chatbot Error:", error);
        addMessage("Server error. Please check backend is running.", "ai");
    }
}
// Hide Loader
function hideLoader() {
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }, 1500);
}

// Close chatbot when clicking ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && aiChatbot.classList.contains('active')) {
        aiChatbot.classList.remove('active');
    }
});

// Prevent body scroll when chatbot is open on mobile
aiChatbot.addEventListener('touchmove', function(e) {
    e.stopPropagation();
}, { passive: false });

fetch("http://localhost:5000/")
  .then(res => res.text())
  .then(data => {
    console.log("Backend says:", data);
  })
  .catch(err => {
    console.error("Error connecting:", err);
  });

  // ================= APPOINTMENT FORM =================


// LOGIN FUNCTION
function loginAdmin() {
    const user = document.getElementById("adminUser").value;
    const pass = document.getElementById("adminPass").value;

    // Simple login (later we secure it)
    if (user === "doctor8969#" && pass === "doctork@1234") {
        alert("Login Successful");

        document.getElementById("adminLoginModal").style.display = "none";
        document.getElementById("adminDashboard").style.display = "block";

        loadAppointments();
    } else {
        alert("Wrong credentials");
    }
}

document.querySelectorAll(".doctor-link").forEach(link => {
  link.addEventListener("click", function () {
    const selectedDoctor = this.getAttribute("data-doctor");

    setTimeout(() => {
      const doctorSelect = document.getElementById("doctor");
      if (doctorSelect) {
        doctorSelect.value = selectedDoctor;
      }
    }, 300);
  });
});