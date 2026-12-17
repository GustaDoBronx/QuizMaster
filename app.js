const QUESTIONS = [
  { c: "geral", q: "Qual é a capital da Austrália?", a: ["Sydney", "Canberra", "Melbourne", "Perth"], r: 1 },
  { c: "geral", q: "Quantos continentes existem?", a: ["5", "6", "7", "8"], r: 2 },
  { c: "geral", q: "Quem pintou a Mona Lisa?", a: ["Van Gogh", "Picasso", "Da Vinci", "Michelangelo"], r: 2 },
  { c: "geral", q: "Qual o maior oceano do mundo?", a: ["Atlântico", "Índico", "Ártico", "Pacífico"], r: 3 },
  { c: "geral", q: "Em que ano o Brasil foi descoberto?", a: ["1500", "1492", "1822", "1530"], r: 0 },
  { c: "ciencia", q: "Qual o símbolo químico do ouro?", a: ["Ag", "Au", "Go", "Or"], r: 1 },
  { c: "ciencia", q: "Qual planeta é conhecido como planeta vermelho?", a: ["Vênus", "Júpiter", "Marte", "Saturno"], r: 2 },
  { c: "ciencia", q: "Quantos ossos tem o corpo humano adulto?", a: ["206", "180", "250", "300"], r: 0 },
  { c: "ciencia", q: "Qual gás as plantas absorvem?", a: ["Oxigênio", "Nitrogênio", "Gás carbônico", "Hélio"], r: 2 },
  { c: "ciencia", q: "Velocidade da luz é aproximadamente:", a: ["300 mil km/s", "30 mil km/s", "3 mil km/s", "1 milhão km/s"], r: 0 },
  { c: "tecnologia", q: "O que significa HTML?", a: ["HyperText Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyper Transfer Main Link"], r: 0 },
  { c: "tecnologia", q: "Qual comando envia commits ao GitHub?", a: ["git pull", "git push", "git send", "git upload"], r: 1 },
  { c: "tecnologia", q: "Qual linguagem roda nativamente no navegador?", a: ["Python", "Java", "C#", "JavaScript"], r: 3 },
  { c: "tecnologia", q: "CSS serve para:", a: ["Banco de dados", "Estilizar páginas", "Lógica do servidor", "Compilar código"], r: 1 },
  { c: "tecnologia", q: "Quem criou o Linux?", a: ["Bill Gates", "Steve Jobs", "Linus Torvalds", "Mark Zuckerberg"], r: 2 },
];

const $ = (id) => document.getElementById(id);
const state = { list: [], index: 0, score: 0, time: 12, left: 0, timer: null, history: [] };

$("highScore").textContent = localStorage.getItem("quizHigh") || 0;

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function start() {
  const cat = $("category").value;
  state.time = Number($("difficulty").value);
  state.list = shuffle(QUESTIONS.filter((q) => cat === "all" || q.c === cat)).slice(0, 10);
  state.index = 0;
  state.score = 0;
  state.history = [];
  show("quiz");
  render();
}

function render() {
  const item = state.list[state.index];
  $("progressText").textContent = `${state.index + 1}/${state.list.length}`;
  $("scoreText").textContent = `${state.score} pts`;
  $("progressBar").style.width = `${(state.index / state.list.length) * 100}%`;
  $("question").textContent = item.q;
  $("nextBtn").classList.add("hidden");
  $("answers").innerHTML = "";
  item.a.forEach((text, i) => {
    const b = document.createElement("button");
    b.className = "answer";
    b.textContent = text;
    b.onclick = () => answer(i);
    $("answers").appendChild(b);
  });
  startTimer();
}

function startTimer() {
  clearInterval(state.timer);
  state.left = state.time;
  updateTimer();
  state.timer = setInterval(() => {
    state.left -= 0.1;
    updateTimer();
    if (state.left <= 0) answer(-1);
  }, 100);
}

function updateTimer() {
  const pct = Math.max(state.left / state.time, 0) * 100;
  const bar = $("timerBar");
  bar.style.width = pct + "%";
  bar.style.background = pct > 50 ? "var(--ok)" : pct > 25 ? "#facc15" : "var(--bad)";
  $("timeLeft").textContent = Math.ceil(Math.max(state.left, 0)) + "s";
}

function answer(i) {
  clearInterval(state.timer);
  const item = state.list[state.index];
  const buttons = $("answers").querySelectorAll(".answer");
  buttons.forEach((b, idx) => {
    b.disabled = true;
    if (idx === item.r) b.classList.add("correct");
    else if (idx === i) b.classList.add("wrong");
  });
  const ok = i === item.r;
  if (ok) state.score += 100 + Math.round(state.left * 10); // bônus por rapidez
  state.history.push({ q: item.q, ok, right: item.a[item.r] });
  $("scoreText").textContent = `${state.score} pts`;
  $("nextBtn").textContent = state.index === state.list.length - 1 ? "Ver resultado" : "Próxima";
  $("nextBtn").classList.remove("hidden");
}

function next() {
  state.index++;
  if (state.index < state.list.length) render();
  else finish();
}

function finish() {
  const hits = state.history.filter((h) => h.ok).length;
  const high = Number(localStorage.getItem("quizHigh") || 0);
  if (state.score > high) localStorage.setItem("quizHigh", state.score);
  $("highScore").textContent = Math.max(high, state.score);
  $("finalScore").textContent = `${state.score} pts`;
  $("finalMsg").textContent = `Você acertou ${hits} de ${state.list.length}. ${state.score > high ? "Novo recorde! 🏆" : ""}`;
  $("review").innerHTML = state.history
    .map((h) => `<li class="${h.ok ? "ok" : "no"}">${h.q}<br><small>Resposta: ${h.right}</small></li>`)
    .join("");
  show("result");
}

$("startBtn").onclick = start;
$("nextBtn").onclick = next;
$("restartBtn").onclick = () => show("start");
