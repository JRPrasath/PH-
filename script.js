const transition = document.querySelector(".page-transition");
const navLinks = document.querySelector(".nav-links");
const menuToggle = document.querySelector(".menu-toggle");
const themeToggle = document.querySelector(".theme-toggle");

menuToggle?.addEventListener("click", () => {
  navLinks?.classList.toggle("open");
});

document.querySelectorAll("a[data-transition]").forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;
    event.preventDefault();
    transition?.classList.add("active");
    setTimeout(() => {
      window.location.href = href;
    }, 280);
  });
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => navLinks?.classList.remove("open"));
});

const savedTheme = localStorage.getItem("paperhouse-theme");
if (savedTheme === "light") {
  document.body.classList.add("light-theme");
}

themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  const isLight = document.body.classList.contains("light-theme");
  localStorage.setItem("paperhouse-theme", isLight ? "light" : "dark");
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  themeToggle.textContent = isLight ? "☀" : "☾";
});

if (themeToggle) {
  const isLight = document.body.classList.contains("light-theme");
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  themeToggle.textContent = isLight ? "☀" : "☾";
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("show");
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

const enquiryForm = document.querySelector("#enquiry-form");
if (enquiryForm) {
  enquiryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.querySelector("#name")?.value?.trim() || "";
    const email = document.querySelector("#email")?.value?.trim() || "";
    const phone = document.querySelector("#phone")?.value?.trim() || "";
    const message = document.querySelector("#message")?.value?.trim() || "";
    const subject = encodeURIComponent("Enquiry - PaperHouse Construction");
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nProject Details:\n${message}`
    );
    window.location.href = `mailto:paperhouseconstructionstudio@gmail.com?subject=${subject}&body=${body}`;
  });
}
