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
// Contact Form (Resend, sent by api/contact.js)
// ==========================================
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector(".form-submit");
  const formMessage = document.getElementById("form-message");

  // type is "success" or "error"; the colours are in styles.css
  const showMessage = (text = "", type = "") => {
    formMessage.className = type;
    formMessage.textContent = text;
  };

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // "required" accepts a field with only spaces, so trim and check again
    ["name", "email", "project"].forEach((field) => {
      const input = contactForm.elements[field];
      input.value = input.value.trim();
    });
    if (!contactForm.reportValidity()) return;

    const data = Object.fromEntries(new FormData(contactForm));

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    showMessage();

    let errorText =
      "Sorry, your message couldn't be sent. Please try again, or email me directly.";

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        // 400 means a field needs fixing, so say which one
        if (response.status === 400 && result.error) errorText = result.error;
        throw new Error(result.error || "The message was not sent");
      }

      contactForm.reset();
      showMessage(
        "Thank you! Your message has been sent. I'll get back to you soon.",
        "success"
      );
    } catch (error) {
      console.error("Contact form:", error);
      showMessage(errorText, "error");
    }

    submitButton.disabled = false;
    submitButton.textContent = "Send message";

    // Disabling the button drops keyboard focus, so put it back
    if (document.activeElement === document.body) {
      submitButton.focus({ preventScroll: true });
    }

    // Make sure the result is visible even if the button was at the screen edge
    formMessage.scrollIntoView({ block: "nearest" });
  });
}

// ==========================================
// Copy Email
// ==========================================
const copyButton = document.getElementById("copy-email");

if (copyButton) {
  const label = copyButton.querySelector("span");
  const address = document.getElementById("email-address");
  let resetTimer;

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      label.textContent = "Copied";
    } catch {
      // Clipboard blocked: select the address so it can be copied by hand
      window.getSelection().selectAllChildren(address);
      label.textContent = "Selected";
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      label.textContent = "Copy email";
    }, 2000);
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
