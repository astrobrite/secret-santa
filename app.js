(() => {
  const config = window.WISHLIST_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const text = (selector, value) => { if (value) $(selector).textContent = value; };

  text("#teamName", config.teamName);
  text("#heroIntro", config.heroIntro);
  text("#wishlistSuffix", config.wishlistTitle);
  text("#wishlistAbout", config.wishlistAbout);

  const giftGrid = $("#giftGrid");
  const wishlistLocked = $("#wishlistLocked");
  const openButton = $("#openLetter");
  const reveal = $("#letterReveal");
  const toast = $("#toast");
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2200);
  }
  const gifts = Array.isArray(config.gifts) ? config.gifts : [];
  giftGrid.innerHTML = gifts.map((gift, index) => {
    const imageName = String(gift.image || "").replace(/[\\/]/g, "");
    return `<article class="gift-card" style="--card-delay:${index * 90}ms">
      <div class="gift-visual">
        <div class="gift-image-link">
          <img src="${escapeAttribute(imageName)}" alt="${escapeAttribute(gift.alt || gift.name || "Подарок")}" loading="lazy" />
        </div>
        <button class="favorite-button" type="button" aria-pressed="false" aria-label="Отметить как любимую идею" title="Отметить как любимую идею"><span aria-hidden="true">♡</span></button>
      </div>
      <div class="gift-copy"><h3>${escapeHTML(gift.name || "Подарок")}</h3><p>${escapeHTML(gift.description || "")}</p></div>
    </article>`;
  }).join("");

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }
  function escapeAttribute(value) { return escapeHTML(value); }
  giftGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".favorite-button");
    if (!button) return;
    const selected = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", selected ? "Убрать отметку любимой идеи" : "Отметить как любимую идею");
    button.title = selected ? "Убрать отметку" : "Отметить как любимую идею";
    button.querySelector("span").textContent = selected ? "♥" : "♡";
    button.closest(".gift-card").classList.toggle("is-favorite", selected);
    showToast(selected ? "Подсказка отмечена как любимая" : "Отметка снята");
  });

  $("#shareButton").addEventListener("click", async () => {
    if (window.location.protocol === "file:") {
      showToast("После публикации карточки здесь появится ссылка для отправки");
      return;
    }
    const link = window.location.href.split("#")[0];
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        const field = document.createElement("textarea");
        field.value = link;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("clipboard unavailable");
      }
      showToast("Ссылка на открытку скопирована");
    } catch {
      showToast("Не удалось скопировать ссылку — скопируй её из адресной строки");
    }
  });

  const stampMessages = [
    "Шарик № 1 говорит: подарок можно выбрать сердцем.",
    "Предсказание с ёлочной ветки: 2027 будет потрясающим годом!",
    "Секретная игрушка одобряет сладкое к любому подарку."
  ];
  let stampIndex = 0;
  $("#stampButton").addEventListener("click", () => {
    const note = $("#stampNote");
    note.textContent = stampMessages[stampIndex % stampMessages.length];
    stampIndex += 1;
    note.hidden = false;
    note.classList.remove("stamp-note-arrives");
    void note.offsetWidth;
    note.classList.add("stamp-note-arrives");
    const stamp = $("#stampButton");
    stamp.classList.remove("stamp-bounce");
    void stamp.offsetWidth;
    stamp.classList.add("stamp-bounce");
  });

  $("#snowToggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const enabled = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(enabled));
    document.body.classList.toggle("snow-paused", !enabled);
    $(".snow-toggle-label").textContent = enabled ? "Снег идёт" : "Без снега";
  });

  openButton.addEventListener("click", () => {
    const lightsAreOn = openButton.getAttribute("aria-pressed") === "true";
    const heroArt = $("#heroArt");
    if (lightsAreOn) {
      openButton.setAttribute("aria-pressed", "false");
      openButton.setAttribute("aria-expanded", "false");
      openButton.classList.remove("is-open");
      heroArt.classList.remove("tree-is-lit");
      openButton.querySelector("b").textContent = "ЗАЖЕЧЬ ОГНИ";
      openButton.querySelector("small").textContent = "письмо снова запечатано";
      reveal.hidden = true;
      reveal.classList.remove("letter-arrives");
      wishlistLocked.hidden = false;
      wishlistLocked.classList.remove("is-unlocking");
      giftGrid.hidden = true;
      giftGrid.classList.remove("gifts-arrive");
      return;
    }

    const letterWasClosed = openButton.getAttribute("aria-expanded") !== "true";
    openButton.setAttribute("aria-pressed", "true");
    openButton.classList.add("is-open");
    heroArt.classList.add("tree-is-lit");
    openButton.querySelector("b").textContent = "ПОТУШИТЬ ОГНИ";
    openButton.querySelector("small").textContent = "письмо уже открыто";
    if (!letterWasClosed) return;

    openButton.setAttribute("aria-expanded", "true");
    $("#greetingText").textContent = config.greeting || "Привет, мой Тайный Санта!";
    $("#aboutText").textContent = config.about || "Я оставила здесь несколько подсказок для подарка, который принесёт радость.";
    reveal.hidden = false;
    reveal.classList.add("letter-arrives");
    wishlistLocked.classList.add("is-unlocking");
    window.setTimeout(() => {
      wishlistLocked.hidden = true;
      giftGrid.hidden = false;
      giftGrid.classList.add("gifts-arrive");
    }, 420);
  });

  $("#showWishlist").addEventListener("click", () => {
    $("#wishlist").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#ornamentButton").addEventListener("click", () => {
    const message = $("#postscriptMessage");
    const isShowing = message.hidden;
    message.hidden = !isShowing;
    $("#ornamentButton").setAttribute("aria-expanded", String(isShowing));
    if (isShowing) {
      message.classList.remove("postscript-message-arrives");
      void message.offsetWidth;
      message.classList.add("postscript-message-arrives");
    }
  });

  if (!gifts.length) {
    giftGrid.innerHTML = '<p class="empty-wishlist">Скоро здесь появятся пожелания.</p>';
  }
})();
