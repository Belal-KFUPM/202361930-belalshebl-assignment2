// js/script.js

document.addEventListener("DOMContentLoaded", () => {
  // ---------------------------
  // Smooth scrolling (JS fallback + offset support)
  // ---------------------------
  const navLinks = document.querySelectorAll('nav a[href^="#"]');
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      // If you have a sticky nav, this prevents hiding the section title behind it
      const nav = document.querySelector("nav");
      const offset = nav ? nav.offsetHeight + 12 : 0;

      const top =
        target.getBoundingClientRect().top + window.pageYOffset - offset;

      window.scrollTo({ top, behavior: "smooth" });

      // Improve accessibility: move focus to the section
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  // ---------------------------
  // Dark/Light theme toggle (saved in localStorage)
  // ---------------------------
  const themeBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      const isDark = theme === "dark";
      themeBtn.textContent = isDark ? "Light mode" : "Dark mode";
      themeBtn.setAttribute("aria-pressed", String(isDark));
    }
  };

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    applyTheme(savedTheme);
  } else {
    // Default: match system preference
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  themeBtn?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
  });

  // ---------------------------
  // Greeting message by time of day
  // ---------------------------
  const greetingEl = document.getElementById("greeting");
  if (greetingEl) {
    const hour = new Date().getHours();
    let greeting = "Hi";

    if (hour >= 5 && hour < 12) greeting = "Good Morning";
    else if (hour >= 12 && hour < 18) greeting = "Good Afternoon";
    else greeting = "Good Evening";

    greetingEl.textContent = `${greeting},`;
  }

  // ---------------------------
  // Only one project open at a time
  // ---------------------------
  const projectDetails = document.querySelectorAll("#projects details");

  projectDetails.forEach((detail) => {
    detail.addEventListener("toggle", () => {
      if (!detail.open) return;

      projectDetails.forEach((other) => {
        if (other !== detail) {
          other.open = false;
        }
      });
    });
  });

  // ---------------------------
  // Fetch and display a fun fact
  // ---------------------------
  const factText = document.getElementById("fact-text");
  const newFactBtn = document.getElementById("new-fact-btn");

  async function loadFunFact() {
    if (!factText) return;

    factText.textContent = "Loading a fun fact...";

    try {
      const response = await fetch("https://uselessfacts.jsph.pl/api/v2/facts/random?language=en");

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      if (!data.text) {
        factText.textContent = "No fact available right now.";
        return;
      }
      
      factText.textContent = data.text;
    } catch (error) {
      factText.textContent = "Sorry, I couldn't load a fact right now.";
      console.error("Error fetching fact:", error);
    }
  }

  loadFunFact();
  newFactBtn?.addEventListener("click", loadFunFact);


  // ---------------------------
  // Contact form validation
  // ---------------------------
  const contactForm = document.getElementById("contact-form");
  const firstInput = document.getElementById("first");
  const lastInput = document.getElementById("last");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");

  const firstError = document.getElementById("first-error");
  const lastError = document.getElementById("last-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const formSuccess = document.getElementById("form-success");

  function showError(input, errorElement, message) {
    input.classList.add("input-error");
    errorElement.textContent = message;
    errorElement.classList.add("show");
  }

  function clearError(input, errorElement) {
    input.classList.remove("input-error");
    errorElement.textContent = "";
    errorElement.classList.remove("show");
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    let isValid = true;
    formSuccess.textContent = "";
    formSuccess.classList.remove("show");

    const firstValue = firstInput.value.trim();
    const lastValue = lastInput.value.trim();
    const emailValue = emailInput.value.trim();
    const messageValue = messageInput.value.trim();

    clearError(firstInput, firstError);
    clearError(lastInput, lastError);
    clearError(emailInput, emailError);
    clearError(messageInput, messageError);

    if (firstValue === "") {
      showError(firstInput, firstError, "Please enter your first name.");
      isValid = false;
    }

    if (lastValue === "") {
      showError(lastInput, lastError, "Please enter your last name.");
      isValid = false;
    }

    if (emailValue === "") {
      showError(emailInput, emailError, "Please enter your email.");
      isValid = false;
    } else if (!isValidEmail(emailValue)) {
      showError(emailInput, emailError, "Please enter a valid email address.");
      isValid = false;
    }

    if (messageValue === "") {
      showError(messageInput, messageError, "Please enter your message.");
      isValid = false;
    } else if (messageValue.length < 10) {
      showError(messageInput, messageError, "Message must be at least 10 characters long.");
      isValid = false;
    }

    if (isValid) {
      formSuccess.textContent = "Thank you! Your message has been submitted successfully.";
      formSuccess.classList.add("show");
      contactForm.reset();

      setTimeout(() => {
        formSuccess.classList.remove("show");
      }, 3000);
    }



  });
});
