// ==========================================
// Mobile Navigation
// ==========================================
const header = document.querySelector(".navbar");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");

if (header && navToggle && navMenu) {
  const setNavOpen = (isOpen) => {
    navMenu.classList.toggle("open", isOpen);
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  };

  const isNavOpen = () => navMenu.classList.contains("open");

  navToggle.addEventListener("click", () => setNavOpen(!isNavOpen()));

  // Close after choosing a section. The scrolling itself is handled by CSS.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", () => setNavOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isNavOpen()) {
      setNavOpen(false);
      navToggle.focus();
    }
  });

  // Close when keyboard focus moves past the menu into the page
  header.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) {
      setNavOpen(false);
    }
  });
}

// ==========================================
// Contact Form (Resend)
// ==========================================
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector("button");
  const formMessage = document.getElementById("form-message");

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    formMessage.textContent = "";
    formMessage.style.color = "";

    const data = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      project: document.getElementById("project").value.trim(),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        formMessage.style.color = "#15703a";
        formMessage.textContent =
          "✅ Thank you! Your message has been sent successfully. I'll get back to you soon.";

        contactForm.reset();
      } else {
        formMessage.style.color = "#b42318";
        formMessage.textContent =
          result.error || "❌ Failed to send your message.";
      }
    } catch (error) {
      console.error(error);

      formMessage.style.color = "#b42318";
      formMessage.textContent =
        "❌ Something went wrong. Please try again later.";
    }

    submitButton.disabled = false;
    submitButton.textContent = "Send project details";

    // Disabling the button drops keyboard focus, so put it back
    if (document.activeElement === document.body) {
      submitButton.focus({ preventScroll: true });
    }

    // Make sure the result is visible even if the button was at the screen edge
    formMessage.scrollIntoView({ block: "nearest" });
  });
}

// ==========================================
// Sticky Project CTA
// ==========================================
(function () {
  const cta = document.getElementById("stickyCta");
  const hero = document.querySelector(".hero") || document.querySelector("header");
  const contact = document.getElementById("contact");

  if (!cta) return;

  function toggleCta() {
    const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
    const pastHero = heroBottom < 0;

    // Stay hidden from the contact form to the end of the page
    const reachedContact = contact
      ? contact.getBoundingClientRect().top < window.innerHeight
      : false;

    if (pastHero && !reachedContact) {
      cta.classList.add("visible");
    } else {
      cta.classList.remove("visible");
    }
  }

  window.addEventListener("scroll", toggleCta, { passive: true });
  toggleCta();
})();
