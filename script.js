const terminalOutput = document.getElementById("terminal-output");
const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const themeToggle = document.getElementById("theme-toggle");
const lightBurst = document.getElementById("light-burst");
const THEME_STORAGE_KEY = "plog-theme";

const commandMap = {
  help: [
    "可用指令:",
    "help        顯示所有指令",
    "about       個人介紹",
    "experience  經歷與技能",
    "contact     聯絡方式",
    "projects    代表作品",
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

let isTyping = false;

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

function playLightBurst() {
  lightBurst.classList.remove("is-animating");
  void lightBurst.offsetWidth;
  lightBurst.classList.add("is-animating");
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

  for (const lineText of lines) {
    await typeLine(group, lineText);
  }

  terminalInput.disabled = false;
  terminalInput.focus();
  isTyping = false;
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

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  playLightBurst();
  applyTheme(nextTheme);
  window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
});

window.addEventListener("load", async () => {
  initializeTheme();
  appendInstantLines([
    "Plog Terminal Portfolio v1.0.0",
    "GitHub Pages Ready",
  ]);
  await typeLines(initialLines);
  terminalInput.focus();
});
