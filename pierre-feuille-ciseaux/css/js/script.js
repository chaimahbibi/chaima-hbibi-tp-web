

const WINNING_SCORE = 5;

const CHOICES = {
  pierre: { label: "Pierre", emoji: "✊", beats: "ciseaux" },
  feuille: { label: "Feuille", emoji: "✋", beats: "pierre" },
  ciseaux: { label: "Ciseaux", emoji: "✌️", beats: "feuille" },
};

// Éléments du DOM
const choiceButtons = document.querySelectorAll(".choice");
const playerScoreEl = document.getElementById("player-score");
const computerScoreEl = document.getElementById("computer-score");
const roundDetail = document.getElementById("round-detail");
const roundResult = document.getElementById("round-result");
const historyList = document.getElementById("history");
const historyEmpty = document.getElementById("history-empty");
const resetButton = document.getElementById("reset");


let playerScore = 0;
let computerScore = 0;
let round = 0;
let gameOver = false;

function getComputerChoice() {
  const keys = Object.keys(CHOICES);
  return keys[Math.floor(Math.random() * keys.length)];
}


function getOutcome(player, computer) {
  if (player === computer) return "draw";
  return CHOICES[player].beats === computer ? "win" : "lose";
}

function showResult(text, type) {
  roundResult.textContent = text;
  roundResult.className = "round-result is-" + type;
  void roundResult.offsetWidth; // relance l'animation CSS
  roundResult.classList.add("pop");
}

function addToHistory(player, computer, outcome) {
  round++;
  const labels = { win: "Gagné", lose: "Perdu", draw: "Égalité" };
  const item = document.createElement("li");
  item.textContent =
    "Manche " + round + " : " + CHOICES[player].emoji + " contre " +
    CHOICES[computer].emoji + " → " + labels[outcome];
  historyList.prepend(item); // la plus récente en premier
  historyEmpty.hidden = true;
}

function endGame() {
  gameOver = true;
  choiceButtons.forEach((button) => (button.disabled = true));
  if (playerScore > computerScore) {
    showResult("🎉 Vous gagnez la partie !", "win");
  } else {
    showResult("L'ordinateur gagne la partie.", "lose");
  }
}

function play(player) {
  if (gameOver) return;

  const computer = getComputerChoice();
  const outcome = getOutcome(player, computer);

  roundDetail.textContent =
    "Vous : " + CHOICES[player].emoji + " " + CHOICES[player].label +
    " — Ordinateur : " + CHOICES[computer].emoji + " " + CHOICES[computer].label;

  if (outcome === "win") {
    playerScore++;
    showResult("Gagné !", "win");
  } else if (outcome === "lose") {
    computerScore++;
    showResult("Perdu !", "lose");
  } else {
    showResult("Égalité", "draw");
  }

  playerScoreEl.textContent = playerScore;
  computerScoreEl.textContent = computerScore;
  addToHistory(player, computer, outcome);

  if (playerScore === WINNING_SCORE || computerScore === WINNING_SCORE) {
    endGame();
  }
}

function resetGame() {
  playerScore = 0;
  computerScore = 0;
  round = 0;
  gameOver = false;
  playerScoreEl.textContent = "0";
  computerScoreEl.textContent = "0";
  roundDetail.textContent = "Choisissez pour lancer la manche.";
  roundResult.textContent = "";
  roundResult.className = "round-result";
  historyList.innerHTML = "";
  historyEmpty.hidden = false;
  choiceButtons.forEach((button) => (button.disabled = false));
}

choiceButtons.forEach((button) => {
  button.addEventListener("click", () => play(button.dataset.choice));
});

resetButton.addEventListener("click", resetGame);
