(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");
  const year = document.querySelector("#current-year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  if (menuButton && navigation) {
    const closeMenu = (restoreFocus = false) => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      if (restoreFocus) {
        menuButton.focus();
      }
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeMenu();
        return;
      }

      menuButton.setAttribute("aria-expanded", "true");
      navigation.classList.add("is-open");
      document.body.classList.add("menu-open");
      navigation.querySelector("a")?.focus();
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        closeMenu(true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760 && menuButton.getAttribute("aria-expanded") === "true") {
        closeMenu();
      }
    });
  }

  const consentCookieName = "p24_cookie_consent";
  const cookieBanner = document.querySelector(".cookie-banner");
  const cookieDialog = document.querySelector("#cookie-preferences");
  const analyticsToggle = document.querySelector("#cookie-analytics");
  const marketingToggle = document.querySelector("#cookie-marketing");

  const readCookieConsent = () => {
    const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${consentCookieName}=`));
    if (cookie) {
      try {
        return JSON.parse(decodeURIComponent(cookie.slice(consentCookieName.length + 1)));
      } catch {
        return null;
      }
    }

    try {
      const localConsent = window.localStorage.getItem(consentCookieName);
      return localConsent ? JSON.parse(localConsent) : null;
    } catch {
      return null;
    }
  };

  const saveCookieConsent = (analytics, marketing) => {
    const consent = {
      essential: true,
      analytics,
      marketing,
      updatedAt: new Date().toISOString()
    };
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${consentCookieName}=${encodeURIComponent(JSON.stringify(consent))}; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;
    try {
      if (document.cookie.includes(`${consentCookieName}=`)) {
        window.localStorage.removeItem(consentCookieName);
      } else {
        window.localStorage.setItem(consentCookieName, JSON.stringify(consent));
      }
    } catch {}
    if (cookieBanner) cookieBanner.hidden = true;
    if (cookieDialog?.open) cookieDialog.close();
  };

  const openCookiePreferences = () => {
    if (!cookieDialog) return;
    const consent = readCookieConsent();
    if (analyticsToggle) analyticsToggle.checked = consent?.analytics === true;
    if (marketingToggle) marketingToggle.checked = consent?.marketing === true;
    cookieDialog.showModal();
  };

  if (cookieBanner) {
    cookieBanner.hidden = Boolean(readCookieConsent());
  }

  document.querySelectorAll("[data-cookie-settings]").forEach((button) => {
    button.addEventListener("click", openCookiePreferences);
  });

  document.querySelectorAll("[data-cookie-accept]").forEach((button) => {
    button.addEventListener("click", () => saveCookieConsent(true, true));
  });

  document.querySelectorAll("[data-cookie-reject]").forEach((button) => {
    button.addEventListener("click", () => saveCookieConsent(false, false));
  });

  document.querySelector("[data-cookie-save]")?.addEventListener("click", () => {
    saveCookieConsent(analyticsToggle?.checked === true, marketingToggle?.checked === true);
  });

  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("js-ready");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
})();