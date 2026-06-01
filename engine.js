let isLoggedIn = false;

let queue = questions.map((_, i) => i);

let currentQuestion = queue.shift();
let currentMode = "writing";

let selectedAnswers = [];
let currentGenerated = null;

let sortingState = null;

let generatedCache = {};

let selectedItem = null;
let placedItems = {
  soch: [],
  podch: []
};


// 🔐 LOGIN + WHITELIST

function login() {

  const auth = window.firebaseAuth;
  const provider = window.googleProvider;

  window.signInWithPopup(auth, provider)
    .then((result) => {

      const user = result.user;

      if (!allowedUsers.includes(user.email)) {

        alert("⛔ Нет доступа к тренажёру");
        return;
      }

      document.getElementById("user").innerText =
        "Вошёл: " + user.email;

      isLoggedIn = true;

      document.getElementById("login-screen").style.display = "none";
      document.getElementById("trainer").style.display = "block";

      showQuestion();
    })

    .catch((error) => {
      console.error(error);
      alert(error.message);
    });
}


// 🧠 ОСНОВНАЯ ЛОГИКА

function checkAnswer() {

  if (!isLoggedIn) {
    alert("Сначала войдите");
    return;
  }

  const input = document
    .getElementById("answer")
    .value
    .toLowerCase()
    .trim();

  const q = questions[currentQuestion];


  // 🟢 WRITING

  if (currentMode === "writing") {

    if (input === q.writing.answer) {

      showBanner("✔ Правильно!", "success");
      nextQuestion();

    } else {

      showBanner("❌ Нет. Попробуем позже!", "error");

      queue.push(currentQuestion);
      currentMode = "mc";
    }
  }


  // 🟡 MC

  else if (currentMode === "mc") {

    if (input === q.mc.correct) {

      showBanner("✔ Правильно!", "success");
      nextQuestion();

    } else {

      showBanner("❌ Нет. Попробуем позже!", "error");

      queue.push(currentQuestion);
      currentMode = "sorting";
    }
  }

  showQuestion();
}


// 🔁 ПЕРЕХОД

function nextQuestion() {

  if (queue.length === 0) {

    document.getElementById("question").innerText =
      "🎉 Тренажёр завершён";

    document.getElementById("answers").innerHTML = "";
    document.getElementById("answer").style.display = "none";

    return;
  }

  currentQuestion = queue.shift();

  selectedItem = null;
  sortingState = null;

placedItems = {
  soch: [],
  podch: []
};

  currentMode = "writing";
  selectedAnswers = [];

  showQuestion();
}


// 🎯 SHOW QUESTION

function showQuestion() {

  if (currentQuestion === undefined) return;

  const q = questions[currentQuestion];

  let question = "";
  let buttons = "";

  document.getElementById("answer").style.display = "inline-block";


  // WRITING

  if (currentMode === "writing") {

    question = q.writing.question;
  }


  // MC

  else if (currentMode === "mc") {

    document.getElementById("answer").style.display = "none";

    question = q.mc.question;

    const options = [
      q.mc.correct,
      ...categories.type.filter(
        t => t !== q.mc.correct
      )
    ];

    buttons = options.map(opt =>
      `<button onclick="choose('${opt}')">${opt}</button>`
    ).join("");
  }

  else if (currentMode === "sorting") {

document.getElementById("answer").style.display = "none";

question = sortingTask.question;

if (!sortingState) {
  sortingState = generateSorting(sortingTask);
}

currentGenerated = sortingState;

console.log(currentGenerated);

buttons = `

<p style="margin-bottom:15px;">
Нажми на союз, а затем на колонку,
куда хочешь его добавить
</p>

<div style="
  display:flex;
  gap:20px;
  justify-content:center;
  margin:20px 0;
">

  <div
    onclick="placeSortingItem('soch')"
    style="
      border:2px solid #ccc;
      border-radius:12px;
      padding:15px;
      width:220px;
      min-height:200px;
      cursor:pointer;
    "
  >
    <h3>Сочинительные</h3>

    ${placedItems.soch.map(i => `
      <div style="margin:8px 0;">
        ${i}
      </div>
    `).join("")}
  </div>

  <div
    onclick="placeSortingItem('podch')"
    style="
      border:2px solid #ccc;
      border-radius:12px;
      padding:15px;
      width:220px;
      min-height:200px;
      cursor:pointer;
    "
  >
    <h3>Подчинительные</h3>

    ${placedItems.podch.map(i => `
      <div style="margin:8px 0;">
        ${i}
      </div>
    `).join("")}
  </div>

</div>

<div style="
  margin-top:30px;
  text-align:center;
">

  ${currentGenerated.items.map(opt => `
    <button
      onclick="selectSortingItem('${opt}')"
      style="
        margin:8px;
        padding:10px 14px;
      "
    >
      ${opt}
    </button>
  `).join("")}

</div>

<div style="
  margin-top:20px;
  text-align:center;
">

  <button onclick="checkSorting()">
    Проверить
  </button>

</div>
`;
}
  document.getElementById("question").innerText = question;
  document.getElementById("answers").innerHTML = buttons;
  document.getElementById("answer").value = "";
}


// 🧩 HELPERS

function showBanner(text, type) {

  const banner = document.getElementById("banner");

  banner.innerText = text;

  banner.className = "";
  banner.classList.add(type);
  banner.classList.add("show");

  setTimeout(() => {
    banner.classList.remove("show");
  }, 2000);
}

function choose(answer) {
  document.getElementById("answer").value = answer;
  checkAnswer();
}

function toggleAnswer(option) {

  if (selectedAnswers.includes(option)) {
    selectedAnswers = selectedAnswers.filter(a => a !== option);
  } else {
    selectedAnswers.push(option);
  }
}

 function selectSortingItem(item) {
  selectedItem = item;
}

function placeSortingItem(group) {

  if (!selectedItem) {
    showBanner("Сначала выбери союз", "error");
    return;
  }

  placedItems[group].push(selectedItem);

  currentGenerated.items =
    currentGenerated.items.filter(x => x !== selectedItem);

  selectedItem = null;

   showQuestion();

}


// 📊 FORMAT3 CHECK

function submitFormat3() {

  const correct = currentGenerated.correct;

  const isCorrect =
    selectedAnswers.length === correct.length &&
    selectedAnswers.every(a => correct.includes(a));

  if (isCorrect) {

    showBanner("✔ Правильно!", "success");
    selectedAnswers = [];
    nextQuestion();

  } else {

    showBanner("❌ Нет. Попробуем позже!", "error");

    queue.push(currentQuestion);
    selectedAnswers = [];

    currentMode = "writing";
    showQuestion();
  }
}

function checkSorting() {

  const correct = currentGenerated.correct;

  const sochCorrect = correct["сочинительный"];
  const podchCorrect = correct["подчинительный"];

  const sochPlaced = placedItems.soch;
  const podchPlaced = placedItems.podch;

  const isCorrect =
    arraysEqual(sochPlaced, sochCorrect) &&
    arraysEqual(podchPlaced, podchCorrect);

  if (isCorrect) {

    showBanner("✔ Правильно!", "success");

    selectedItem = null;

    placedItems = {
      soch: [],
      podch: []
    };

    nextQuestion();

  } else {

  showBanner("❌ Нет. Попробуй ещё раз!", "error");

  queue.push(currentQuestion); // 🔁 в очередь

  placedItems = {
    soch: [],
    podch: []
  };

  selectedItem = null;

  sortingState = null;

  currentMode = "writing"; // 🔁 сброс режима

  showQuestion(); // 🔁 перерисовка
}
}

// 🎲 MATCHING GENERATOR

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function getRandomItems(arr, count, exclude = []) {

  const filtered = arr.filter(x => !exclude.includes(x));

  return shuffle(filtered).slice(0, count);
}

function generateFormat3Options(format3) {

  const correct = format3.correct;

  const extraCorrect = getRandomItems(
    categories[format3.correctCategory],
    1,
    correct
  );

  const wrongAnswers = getRandomItems(
    categories[format3.wrongCategory],
    2
  );

  const all = shuffle([
    ...correct,
    ...extraCorrect,
    ...wrongAnswers
  ]);

  return {
    options: all,
    correct: [...correct, ...extraCorrect]
  };
}

function generateSorting(task) {

  const items = [];

  for (const group in task.groups) {
    items.push(...task.groups[group]);
  }

  return {
    items: shuffle(items),
    correct: task.groups
  };
}

 function placeSortingItem(group) {

  if (!selectedItem) {
    showBanner("Сначала выбери союз", "error");
    return;
  }

  // ❗ 1. удаляем из доступных items
  sortingState.items = sortingState.items.filter(
    x => x !== selectedItem
  );

  // ❗ 2. кладём в группу
  placedItems[group].push(selectedItem);

  selectedItem = null;

  // ❗ 3. перерисовываем
  showQuestion();
}

function arraysEqual(a, b) {
  if (a.length !== b.length) return false;
  return a.every(x => b.includes(x));
}