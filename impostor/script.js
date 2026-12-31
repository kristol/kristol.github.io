"use strict";

const MIN_PLAYERS = 3;
const MAX_PLAYERS = 20;

// Taps are ignored for this long after a screen or card appears, so the second
// half of a double tap cannot press whatever has just moved under the finger.
const TAP_GUARD_MS = 350;

const elements = {
  menuScreen: document.getElementById("menu-screen"),
  revealScreen: document.getElementById("reveal-screen"),
  playerCount: document.getElementById("player-count"),
  minusButton: document.getElementById("players-minus"),
  plusButton: document.getElementById("players-plus"),
  languageInputs: document.querySelectorAll('input[name="language"]'),
  startButton: document.getElementById("start-button"),
  exitButton: document.getElementById("exit-button"),
  progress: document.getElementById("progress"),
  turnPrompt: document.getElementById("turn-prompt"),
  card: document.getElementById("card"),
  cardFront: document.getElementById("card-front"),
  cardBack: document.getElementById("card-back"),
  privacyNote: document.getElementById("privacy-note"),
  hideButton: document.getElementById("hide-button"),
};

// Menu choices. They live in memory only and last until the page is closed.
const settings = { playerCount: 5, language: "en" };

// Each language draws from its own bag and remembers its own last word.
const shuffleBags = {
  en: { remaining: [], previousWord: null },
  hu: { remaining: [], previousWord: null },
};

// The current round, or null when nobody is playing. This is the only place
// that holds the secret word and the impostor. It is never stored or logged.
let round = null;

// What the reveal screen accepts right now:
//   "locked"   - an animation is running, every card tap is ignored
//   "ready"    - face down, waiting for the current player to tap the card
//   "revealed" - face up, waiting for HIDE MY CARD
let phase = "locked";

// The one pending animation step. Exiting a round cancels it.
let pendingStep = null;

/* ---------- Randomness ---------- */

// Returns a uniform random integer from 0 to max - 1.
function randomIndex(max) {
  if (!globalThis.crypto?.getRandomValues) {
    return Math.floor(Math.random() * max);
  }
  // 2^32 is rarely a multiple of max, so a plain modulo would slightly favour
  // low numbers. Values above the last full multiple are thrown away instead.
  const range = 2 ** 32;
  const limit = range - (range % max);
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

// Fisher-Yates: every ordering is equally likely. The input is left untouched.
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ---------- Words ---------- */

// Draws a word without repeats until the language's whole list has been used.
function drawWord(language) {
  const bag = shuffleBags[language];

  if (bag.remaining.length === 0) {
    bag.remaining = shuffled(WORDS[language]);

    // Words are taken from the end. If a fresh bag would start with the word
    // that was just played, swap it with a random other position.
    const next = bag.remaining.length - 1;
    if (next > 0 && bag.remaining[next] === bag.previousWord) {
      const other = randomIndex(next);
      [bag.remaining[next], bag.remaining[other]] = [bag.remaining[other], bag.remaining[next]];
    }
  }

  bag.previousWord = bag.remaining.pop();
  return bag.previousWord;
}

/* ---------- Round state ---------- */

function createRound(playerCount, language) {
  return {
    playerCount,
    language,
    word: drawWord(language),
    // A single index means there is always exactly one impostor.
    impostorIndex: randomIndex(playerCount),
    currentPlayer: 0,
  };
}

// The role of the player holding the phone. The impostor's result does not
// contain the word at all, so it can never reach their card.
function currentRole() {
  if (round.currentPlayer === round.impostorIndex) {
    return { isImpostor: true };
  }
  return { isImpostor: false, word: round.word };
}

/* ---------- Menu ---------- */

function setPlayerCount(count) {
  settings.playerCount = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, count));
  elements.playerCount.textContent = settings.playerCount;
  elements.minusButton.disabled = settings.playerCount === MIN_PLAYERS;
  elements.plusButton.disabled = settings.playerCount === MAX_PLAYERS;
}

function setLanguage(language) {
  settings.language = language;
  for (const input of elements.languageInputs) {
    input.checked = input.value === language;
  }
}

/* ---------- Screens and timing ---------- */

function showScreen(screen) {
  elements.menuScreen.hidden = screen !== elements.menuScreen;
  elements.revealScreen.hidden = screen !== elements.revealScreen;
  window.scrollTo(0, 0);
}

// Reads a duration from style.css, which keeps CSS and JavaScript in step and
// picks up the shorter reduced-motion values.
function cssDuration(name) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
}

// Runs the next step of an animation. Timers are used instead of transitionend
// because that event does not fire when a transition is skipped or interrupted.
function afterDelay(delay, step) {
  clearTimeout(pendingStep);
  pendingStep = setTimeout(step, delay);
}

/* ---------- Card ---------- */

function addRoleLine(parent, className, text) {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  parent.append(line);
  return line;
}

// Puts the current player's role on the card. Called only after they tap.
function writeCardRole() {
  const role = currentRole();
  const content = document.createElement("div");
  content.className = "role";

  addRoleLine(content, "role-label", role.isImpostor ? "YOUR ROLE" : "YOUR WORD");
  const text = addRoleLine(content, "role-text", role.isImpostor ? "IMPOSTOR" : role.word);
  if (role.isImpostor) {
    addRoleLine(content, "role-hint", "You don’t know the secret word. Good luck bluffing!");
  } else {
    text.lang = round.language;
  }

  elements.cardBack.classList.toggle("is-impostor", role.isImpostor);
  elements.cardBack.replaceChildren(content);
  fitToWidth(text);
}

// Shrinks one line of text until it fits inside its container.
function fitToWidth(line) {
  const available = line.clientWidth;
  if (line.scrollWidth <= available) return;
  const size = parseFloat(getComputedStyle(line).fontSize);
  line.style.fontSize = `${Math.floor((size * available) / line.scrollWidth)}px`;
}

// Removes the role from the page, including the red impostor styling.
function clearCardRole() {
  elements.cardBack.replaceChildren();
  elements.cardBack.classList.remove("is-impostor");
}

/* ---------- Reveal sequence ---------- */

function showCurrentTurn() {
  const player = round.currentPlayer + 1;
  elements.progress.textContent = `${player} / ${round.playerCount}`;
  elements.turnPrompt.textContent = `Player ${player}, it’s your turn.`;
  elements.privacyNote.hidden = false;
  elements.hideButton.hidden = true;
}

// Accepts the player's tap once the card has arrived and the guard has passed.
function unlockCard() {
  phase = "locked";
  elements.cardFront.disabled = true;
  afterDelay(Math.max(TAP_GUARD_MS, cssDuration("--deal-time")), () => {
    elements.card.classList.remove("is-dealt");
    elements.cardFront.disabled = false;
    phase = "ready";
  });
}

function startRound() {
  if (round) return;
  round = createRound(settings.playerCount, settings.language);
  showCurrentTurn();
  showScreen(elements.revealScreen);
  elements.card.classList.add("is-dealt");
  unlockCard();
}

function revealCard() {
  if (phase !== "ready") return;
  phase = "locked";
  elements.cardFront.disabled = true;

  writeCardRole();
  elements.card.classList.add("is-flipped");
  elements.privacyNote.hidden = true;
  elements.hideButton.hidden = false;
  elements.hideButton.disabled = true;

  afterDelay(cssDuration("--flip-time"), () => {
    elements.card.classList.add("is-settled");
    // The button stays disabled a little longer so that a double tap on the
    // card cannot hide it before it has been read.
    afterDelay(TAP_GUARD_MS, () => {
      elements.hideButton.disabled = false;
      phase = "revealed";
    });
  });
}

function hideCard() {
  if (phase !== "revealed") return;
  phase = "locked";
  elements.hideButton.disabled = true;

  // Order matters: the role leaves the page first, and only then does the now
  // blank card start turning over.
  clearCardRole();
  elements.card.classList.remove("is-settled", "is-flipped");

  const isLastPlayer = round.currentPlayer === round.playerCount - 1;
  afterDelay(cssDuration("--flip-time"), isLastPlayer ? endRound : dealNextCard);
}

function dealNextCard() {
  elements.card.classList.add("is-leaving");
  afterDelay(cssDuration("--deal-time"), () => {
    round.currentPlayer += 1;
    showCurrentTurn();
    elements.card.classList.remove("is-leaving");
    elements.card.classList.add("is-dealt");
    unlockCard();
  });
}

// Used both after the last player and when a round is abandoned. Everything
// secret is erased before the menu appears.
function endRound() {
  clearTimeout(pendingStep);
  round = null;
  phase = "locked";

  clearCardRole();
  elements.card.classList.remove("is-flipped", "is-settled", "is-leaving", "is-dealt");
  elements.progress.textContent = "";
  elements.turnPrompt.textContent = "";

  showScreen(elements.menuScreen);
}

/* ---------- Offline support ---------- */

// The relative URL resolves against this page, so the worker's scope is the
// folder the app is served from, whether that is "/", "/impostor/" or deeper.
function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js", { scope: "./" }).catch(() => {
      // The game still works without it, just not offline.
    });
  });
}

/* ---------- Start-up ---------- */

function init() {
  setPlayerCount(settings.playerCount);
  // Browsers may restore an old radio choice on reload, so set it explicitly.
  setLanguage(settings.language);

  elements.minusButton.addEventListener("click", () => setPlayerCount(settings.playerCount - 1));
  elements.plusButton.addEventListener("click", () => setPlayerCount(settings.playerCount + 1));
  for (const input of elements.languageInputs) {
    input.addEventListener("change", () => setLanguage(input.value));
  }
  elements.startButton.addEventListener("click", startRound);
  elements.cardFront.addEventListener("click", revealCard);
  elements.hideButton.addEventListener("click", hideCard);
  elements.exitButton.addEventListener("click", endRound);

  // Older iOS versions only show :active styles when a touch listener exists.
  document.addEventListener("touchstart", () => {}, { passive: true });

  registerServiceWorker();
}

init();
