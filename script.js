const terminalOutput = document.getElementById("terminal-output");
const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const themeToggle = document.getElementById("theme-toggle");
const appLayer = document.getElementById("app-layer");
const commandShortcuts = document.getElementById("command-shortcuts");
const THEME_STORAGE_KEY = "plog-theme";
const shortcutCommands = ["help", "about", "experience", "projects", "me.exe", "contact.exe"];

const commandMap = {
  help: [
    "可用指令:",
    "help        顯示所有指令",
    "about       個人介紹",
    "experience  經歷與技能",
    "contact     聯絡方式",
    "projects    代表作品",
    "me.exe      開啟個人介紹視窗",
    "contact.exe 開啟聯絡方式視窗",
    "clear       清空終端機畫面",
  ],
  about: [
    "你好，我是 Charlie。",
    "我專注於前端體驗、互動設計與產品工程，喜歡把資訊整理成直覺、可操作的介面。",
    "這個網站模擬命令列操作，讓訪客以探索的方式認識我。",
  ],
  experience: [
    "經歷摘要:",
    "Frontend Engineer / 建立可維護的產品介面與設計系統",
    "UI Prototyping / 將概念快速轉為可測試的互動原型",
    "Creative Development / 結合敘事、動態效果與品牌語言",
    "技能: JavaScript, TypeScript, React, CSS, UX thinking",
  ],
  contact: [
    "聯絡方式:",
    "Email: hello@example.com",
    "GitHub: github.com/your-account",
    "LinkedIn: linkedin.com/in/your-profile",
    "你可以把這些內容改成自己的真實資訊。",
  ],
  projects: [
    "代表作品:",
    "1. Terminal Portfolio / 以 CLI 互動呈現個人資訊",
    "2. Design System / 建立跨產品共用元件與規範",
    "3. Campaign Microsite / 結合動畫與敘事的品牌頁面",
  ],
};

const initialLines = [
  "歡迎來到我的終端機網站。",
  "輸入 `help` 查看可用指令。",
];

const appDefinitions = {
  "me.exe": {
    title: "me.exe",
    kicker: "PERSONAL PROFILE",
    heading: "Charlie",
    description:
      "我專注於前端體驗、互動設計與產品工程，喜歡把資訊整理成直覺、可探索的介面，也擅長把概念快速轉成可驗證的原型。",
    highlights: [
      "Frontend Engineer，熟悉互動介面與設計系統建置",
      "重視敘事感、細節與產品可用性",
      "擅長 JavaScript、TypeScript、React 與 CSS",
    ],
  },
  "contact.exe": {
    title: "contact.exe",
    kicker: "CONTACT CHANNELS",
    heading: "聯絡方式",
    description:
      "如果你對合作、產品開發或互動設計有興趣，可以透過以下方式找到我。這些內容可以替換成你的真實資訊。",
    highlights: [
      "Email: hello@example.com",
      "GitHub: github.com/your-account",
      "LinkedIn: linkedin.com/in/your-profile",
    ],
  },
};

let isTyping = false;
let topZIndex = 20;

function setShortcutState(disabled) {
  Array.from(commandShortcuts.querySelectorAll(".command-shortcut")).forEach((button) => {
    button.disabled = disabled;
  });
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "light"));
  themeToggle.querySelector(".shortcut-label").textContent =
    theme === "light" ? "關燈" : "開燈";
}

function initializeTheme() {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme === "light" ? "light" : "dark");
}

function renderShortcutButtons() {
  commandShortcuts.innerHTML = shortcutCommands
    .map(
      (command) =>
        `<button class="command-shortcut" type="button" data-command="${command}">${command}</button>`
    )
    .join("");
}

function closeAppWindow(appId) {
  const windowElement = appLayer.querySelector(`[data-app-id="${appId}"]`);

  if (windowElement) {
    if (windowElement.classList.contains("is-closing")) {
      return;
    }

    windowElement.classList.remove("is-opening", "is-dragging");
    windowElement.classList.add("is-closing");
    windowElement.addEventListener(
      "animationend",
      () => {
        windowElement.remove();
      },
      { once: true }
    );
  }
}

function bringWindowToFront(windowElement) {
  topZIndex += 1;
  windowElement.style.zIndex = String(topZIndex);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setWindowPosition(windowElement, left, top) {
  const maxLeft = Math.max(0, window.innerWidth - windowElement.offsetWidth);
  const maxTop = Math.max(0, window.innerHeight - windowElement.offsetHeight);
  const nextLeft = clamp(left, 0, maxLeft);
  const nextTop = clamp(top, 0, maxTop);

  windowElement.style.left = `${nextLeft}px`;
  windowElement.style.top = `${nextTop}px`;
  windowElement.style.transform = "none";
}

function getInitialWindowPosition(windowElement) {
  const openWindows = Array.from(appLayer.querySelectorAll(".app-window")).filter(
    (item) => item !== windowElement && !item.classList.contains("is-closing")
  );
  const stepX = 36;
  const stepY = 30;
  const baseLeft = (window.innerWidth - windowElement.offsetWidth) / 2;
  const baseTop = 24;
  const offsetIndex = openWindows.length;

  return {
    left: baseLeft + offsetIndex * stepX,
    top: baseTop + offsetIndex * stepY,
  };
}

function enableWindowDragging(windowElement) {
  const header = windowElement.querySelector(".app-window-header");
  let dragState = null;

  header.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".app-window-close")) {
      return;
    }

    const windowRect = windowElement.getBoundingClientRect();
    const initialLeft =
      parseFloat(windowElement.style.left) || windowRect.left;
    const initialTop = parseFloat(windowElement.style.top) || windowRect.top;

    dragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - windowRect.left,
      offsetY: event.clientY - windowRect.top,
      left: initialLeft,
      top: initialTop,
    };

    bringWindowToFront(windowElement);
    windowElement.classList.add("is-dragging");
    header.setPointerCapture(event.pointerId);
  });

  header.addEventListener("pointermove", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) {
      return;
    }

    const nextLeft = event.clientX - dragState.offsetX;
    const nextTop = event.clientY - dragState.offsetY;
    setWindowPosition(windowElement, nextLeft, nextTop);
  });

  const releaseDrag = (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) {
      return;
    }

    windowElement.classList.remove("is-dragging");

    if (header.hasPointerCapture(event.pointerId)) {
      header.releasePointerCapture(event.pointerId);
    }

    dragState = null;
  };

  header.addEventListener("pointerup", releaseDrag);
  header.addEventListener("pointercancel", releaseDrag);
}

function renderAppWindow(appId) {
  const app = appDefinitions[appId];

  if (!app) {
    return;
  }

  closeAppWindow(appId);

  const windowElement = document.createElement("article");
  windowElement.className = "app-window is-hidden";
  windowElement.dataset.appId = appId;
  windowElement.innerHTML = `
    <header class="app-window-header">
      <div class="app-window-title">${app.title}</div>
      <button class="app-window-close" type="button" aria-label="關閉 ${app.title}">×</button>
    </header>
    <div class="app-window-body">
      <p class="app-window-kicker">${app.kicker}</p>
      <h2>${app.heading}</h2>
      <p>${app.description}</p>
      <ul class="app-window-list">
        ${app.highlights.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </div>
  `;

  const closeButton = windowElement.querySelector(".app-window-close");
  closeButton.addEventListener("click", () => {
    closeAppWindow(appId);
    terminalInput.focus();
  });

  appLayer.appendChild(windowElement);
  bringWindowToFront(windowElement);
  enableWindowDragging(windowElement);
  const initialPosition = getInitialWindowPosition(windowElement);
  setWindowPosition(windowElement, initialPosition.left, initialPosition.top);
  windowElement.classList.remove("is-hidden");
  windowElement.addEventListener(
    "animationend",
    () => {
      windowElement.classList.remove("is-opening");
    },
    { once: true }
  );

  requestAnimationFrame(() => {
    windowElement.classList.add("is-opening");
  });
}

function createLineGroup() {
  const group = document.createElement("div");
  group.className = "line-group";
  terminalOutput.appendChild(group);
  return group;
}

function appendCommand(command) {
  const group = createLineGroup();
  const line = document.createElement("div");
  line.className = "command-line";
  line.textContent = `guest@site:~$ ${command}`;
  group.appendChild(line);
  scrollToBottom();
  return group;
}

function appendInstantLines(lines) {
  const group = createLineGroup();
  lines.forEach((text) => {
    const line = document.createElement("div");
    line.className = "output-line";
    line.textContent = text;
    group.appendChild(line);
  });
  scrollToBottom();
}

function typeLine(container, text, speed = 22) {
  return new Promise((resolve) => {
    const line = document.createElement("div");
    line.className = "output-line typing";
    container.appendChild(line);

    let index = 0;
    const step = () => {
      line.textContent = text.slice(0, index);
      index += 1;
      scrollToBottom();

      if (index <= text.length) {
        window.setTimeout(step, speed);
      } else {
        line.classList.remove("typing");
        resolve();
      }
    };

    step();
  });
}

async function typeLines(lines) {
  const group = createLineGroup();
  isTyping = true;
  terminalInput.disabled = true;
  setShortcutState(true);

  for (const lineText of lines) {
    await typeLine(group, lineText);
  }

  terminalInput.disabled = false;
  setShortcutState(false);
  terminalInput.focus();
  isTyping = false;
}

async function simulateCommandInput(command) {
  if (isTyping) {
    return;
  }

  isTyping = true;
  terminalInput.disabled = true;
  setShortcutState(true);
  terminalInput.focus();
  terminalInput.value = "";

  for (const char of command) {
    terminalInput.value += char;
    await new Promise((resolve) => window.setTimeout(resolve, 45));
  }

  terminalInput.disabled = false;
  isTyping = false;
  await runCommand(command);
}

function scrollToBottom() {
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

async function runCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();

  if (!command) {
    return;
  }

  if (command === "clear") {
    appendCommand(command);
    terminalOutput.innerHTML = "";
    return;
  }

  appendCommand(command);

  if (appDefinitions[command]) {
    renderAppWindow(command);
    await typeLines([
      `已啟動 ${command}`,
      "新的應用程式視窗已開啟。",
    ]);
    return;
  }

  if (commandMap[command]) {
    await typeLines(commandMap[command]);
    return;
  }

  await typeLines([
    `找不到指令: ${command}`,
    "輸入 `help` 來查看可用指令。",
  ]);
}

terminalForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isTyping) {
    return;
  }

  const command = terminalInput.value;
  terminalInput.value = "";
  await runCommand(command);
});

commandShortcuts.addEventListener("click", async (event) => {
  const button = event.target.closest(".command-shortcut");

  if (!button) {
    return;
  }

  await simulateCommandInput(button.dataset.command);
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  applyTheme(nextTheme);
  window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
});

window.addEventListener("load", async () => {
  initializeTheme();
  renderShortcutButtons();
  setShortcutState(false);
  appendInstantLines([
    "Plog Terminal Portfolio v1.0.0",
    "GitHub Pages Ready",
  ]);
  await typeLines(initialLines);
  terminalInput.focus();
});
