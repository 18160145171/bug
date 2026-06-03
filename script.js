const input = document.querySelector("#textInput");
const checkButton = document.querySelector("#checkButton");
const clearButton = document.querySelector("#clearButton");
const sampleButton = document.querySelector("#sampleButton");
const resultList = document.querySelector("#resultList");
const issueCount = document.querySelector("#issueCount");
const scoreTitle = document.querySelector("#scoreTitle");
const wordCount = document.querySelector("#wordCount");
const sentenceCount = document.querySelector("#sentenceCount");
const qualityScore = document.querySelector("#qualityScore");

const sampleText = `今天我们要要发布一个文本检查 demo, 它可以发现一些常见错误。
比如中文句子里面混用了 English comma, 还有多余  的空格。
This is a english sentence. 这个工具也会提示更自然的表达。`;

const rules = [
  {
    name: "重复词",
    severity: "error",
    pattern: /([\u4e00-\u9fa5]{1,4})\1/g,
    message: "发现疑似重复词，建议确认是否需要删除一个。",
  },
  {
    name: "连续空格",
    severity: "warning",
    pattern: / {2,}/g,
    message: "发现连续空格，建议保留一个或改为换行。",
  },
  {
    name: "中文语境英文逗号",
    severity: "warning",
    pattern: /[\u4e00-\u9fa5],[\s\S]{0,8}[\u4e00-\u9fa5]/g,
    message: "中文句子中建议使用中文逗号“，”。",
  },
  {
    name: "中文语境英文句号",
    severity: "warning",
    pattern: /[\u4e00-\u9fa5]\.[\s\S]{0,8}[\u4e00-\u9fa5]/g,
    message: "中文句子中建议使用中文句号“。”。",
  },
  {
    name: "英文冠词",
    severity: "info",
    pattern: /\ba\s+[aeiou]/gi,
    message: "英文中元音音素开头的词前通常使用“an”。",
  },
  {
    name: "句首小写",
    severity: "info",
    pattern: /(^|[.!?]\s+)[a-z]/g,
    message: "英文句首通常需要大写。",
  },
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getSnippet(text, index, length) {
  const start = Math.max(index - 12, 0);
  const end = Math.min(index + length + 12, text.length);
  return text.slice(start, end).replace(/\n/g, " ");
}

function collectIssues(text) {
  const issues = [];

  for (const rule of rules) {
    const matches = text.matchAll(rule.pattern);
    for (const match of matches) {
      issues.push({
        name: rule.name,
        severity: rule.severity,
        message: rule.message,
        index: match.index,
        match: match[0],
        snippet: getSnippet(text, match.index, match[0].length),
      });
    }
  }

  if (text.trim().length > 0 && !/[。！？.!?]$/.test(text.trim())) {
    issues.push({
      name: "结尾标点",
      severity: "info",
      message: "文本结尾缺少结束标点，建议补充。",
      index: text.trim().length - 1,
      match: text.trim().slice(-1),
      snippet: text.trim().slice(-24),
    });
  }

  return issues.sort((a, b) => a.index - b.index);
}

function renderStats(text, issues) {
  const cleanText = text.trim();
  const sentences = cleanText ? cleanText.split(/[。！？.!?]+/).filter(Boolean).length : 0;
  const score = cleanText ? Math.max(0, 100 - issues.length * 8) : "--";

  wordCount.textContent = cleanText.length;
  sentenceCount.textContent = sentences;
  qualityScore.textContent = score;
  issueCount.textContent = issues.length;

  if (!cleanText) {
    scoreTitle.textContent = "等待检查";
  } else if (issues.length === 0) {
    scoreTitle.textContent = "没有明显问题";
  } else {
    scoreTitle.textContent = "发现可改进项";
  }
}

function renderIssues(issues) {
  if (issues.length === 0) {
    resultList.innerHTML = '<p class="empty-state all-good">没有发现明显错误，可以继续细化表达。</p>';
    return;
  }

  resultList.innerHTML = issues
    .map((issue) => `
      <article class="issue-card ${issue.severity}">
        <strong>${escapeHtml(issue.name)}</strong>
        <p>${escapeHtml(issue.message)}</p>
        <span class="snippet">${escapeHtml(issue.snippet)}</span>
      </article>
    `)
    .join("");
}

function checkText() {
  const text = input.value;
  const issues = collectIssues(text);
  renderStats(text, issues);
  renderIssues(issues);
}

checkButton.addEventListener("click", checkText);
input.addEventListener("input", checkText);

clearButton.addEventListener("click", () => {
  input.value = "";
  renderStats("", []);
  resultList.innerHTML = '<p class="empty-state">输入文本后点击检查，建议会显示在这里。</p>';
});

sampleButton.addEventListener("click", () => {
  input.value = sampleText;
  checkText();
});
