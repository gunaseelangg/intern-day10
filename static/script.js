(() => {
  const brandLink = document.getElementById("brandLink");
  const navHome = document.getElementById("navHome");
  const navAbout = document.getElementById("navAbout");
  const navNewChat = document.getElementById("navNewChat");
  const backToChatBtn = document.getElementById("backToChatBtn");

  const homeView = document.getElementById("homeView");
  const aboutView = document.getElementById("aboutView");
  const welcomeSection = document.getElementById("welcomeSection");
  const messagesEl = document.getElementById("messages");
  const chatScroll = document.getElementById("chatScroll");

  const chatForm = document.getElementById("chatForm");
  const messageInput = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");
  const suggestionButtons = document.querySelectorAll(".suggestion-link");

  let isSending = false;

  const USER_ICON =
    '<svg class="message-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="8" r="4"></circle>' +
    '<path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"></path>' +
    "</svg>";

  const BOT_ICON =
    '<svg class="message-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>' +
    "</svg>";

  function showView(view) {
    const isAbout = view === "about";
    homeView.hidden = isAbout;
    aboutView.hidden = !isAbout;
    navHome.classList.toggle("is-active", !isAbout);
    navAbout.classList.toggle("is-active", isAbout);
    if (!isAbout) {
      messageInput.focus();
    }
  }

  function resizeInput() {
    messageInput.style.height = "auto";
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + "px";
  }

  function scrollToBottom() {
    chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  function showConversation() {
    if (!welcomeSection.hidden) {
      welcomeSection.hidden = true;
      messagesEl.hidden = false;
    }
  }

  function appendMessage(role, text, pending = false) {
    showConversation();

    const wrapper = document.createElement("div");
    wrapper.className = "message " + (role === "user" ? "message-user" : "message-bot");
    if (pending) {
      wrapper.classList.add("is-pending");
    }

    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.innerHTML = role === "user" ? USER_ICON + "<span>You</span>" : BOT_ICON + "<span>ALMNIKA</span>";

    const body = document.createElement("p");
    body.className = "message-body";
    body.textContent = text;

    wrapper.appendChild(meta);
    wrapper.appendChild(body);
    messagesEl.appendChild(wrapper);
    scrollToBottom();

    return { wrapper, body };
  }

  function setBusy(busy) {
    isSending = busy;
    sendBtn.disabled = busy;
  }

  async function sendMessage(queryText, displayText) {
    const trimmed = queryText.trim();
    if (!trimmed || isSending) {
      return;
    }

    showView("home");
    appendMessage("user", displayText || trimmed);

    messageInput.value = "";
    resizeInput();

    setBusy(true);
    const pendingMsg = appendMessage("bot", "...", true);

    try {
      const response = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await response.json().catch(() => ({}));
      pendingMsg.wrapper.classList.remove("is-pending");

      if (!response.ok) {
        pendingMsg.body.textContent = data.error || "Something went wrong. Please try again.";
      } else {
        pendingMsg.body.textContent = data.reply || "No response received.";
      }
    } catch (err) {
      pendingMsg.wrapper.classList.remove("is-pending");
      pendingMsg.body.textContent = "Unable to reach the server. Please check that app.py is running.";
    } finally {
      setBusy(false);
      scrollToBottom();
      messageInput.focus();
    }
  }

  function clearChat() {
    messagesEl.innerHTML = "";
    messagesEl.hidden = true;
    welcomeSection.hidden = false;
    messageInput.value = "";
    resizeInput();
    showView("home");
    scrollToBottom();
  }

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(messageInput.value);
  });

  messageInput.addEventListener("input", resizeInput);

  messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(messageInput.value);
    }
  });

  suggestionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const query = button.getAttribute("data-query") || button.textContent;
      const label = button.getAttribute("data-label") || button.textContent;
      sendMessage(query, label);
    });
  });

  brandLink.addEventListener("click", (event) => {
    event.preventDefault();
    showView("home");
  });

  navHome.addEventListener("click", () => showView("home"));
  navAbout.addEventListener("click", () => showView("about"));
  navNewChat.addEventListener("click", clearChat);
  backToChatBtn.addEventListener("click", () => showView("home"));

  messageInput.focus();
})();
