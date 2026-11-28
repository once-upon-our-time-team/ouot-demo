// Symbols and square numbers follow the supplied Memory Sharing Game board.
const themes = [
  ["Gift", "🎁", "Surprises", [24,37,81], "When did someone surprise you in a way you still remember?", "What made that moment unexpected?"],
  ["Heart", "❤️", "Pride and happiness", [29,42,84], "What is one small thing you felt proud of doing?", "Have you ever felt proud for a similar reason?"],
  ["Conversation", "💬", "Shared experiences", [18,22,78], "What do we enjoy doing together?", "What do you remember about the last time we did it?"],
  ["Question", "❓", "Discoveries", [6,21,65], "What would you like to learn about each other today?", "What would you like to ask in return?"],
  ["Sprout", "🌱", "Learning and change", [36,90,96], "When did you try something for the first time?", "Who helped you get started?"],
  ["Sun", "☀️", "Joy and laughter", [43,57,95], "Can you remember a time you laughed so hard you could barely speak?", "What part still makes you smile?"],
  ["Palette", "🎨", "Hobbies and making", [16,34,41], "What would you like to make with the person sitting across from you?", "Which part would each of you want to try?"],
  ["Book", "📖", "Personal stories", [8,51,73], "What family story would you like us to tell again?", "Do you remember a different detail?"],
  ["Light bulb", "💡", "Advice", [58,67,77], "What is something you learned that you could teach me?", "How could we try it together?"],
  ["Ball", "⚽", "Games and activities", [4,13,31], "What game did you love playing when you were little?", "Could you teach me the first move?"],
  ["Music", "🎵", "Music and movies", [54,61,99], "Which song or film always puts you in a good mood?", "When do you like to hear or watch it?"],
  ["Camera", "📷", "Special moments", [68,79], "If you could take a photo of one day from memory, which day would you choose?", "What would be just outside the picture?"]
];
const boardThemes = new Map();
for (const theme of themes) for (const square of theme[3]) boardThemes.set(square, theme);
const playerNames = ["Grandparent","Grandchild"];
const positions = [1,1];
let player = 0;
let moving = false;
let finished = false;
const board = document.querySelector(".board-map");
const squares = board.querySelector(".squares");
const pawns = Array.from(board.querySelectorAll(".pawn"));
function coordinates(square) {
  const row = Math.floor((square - 1) / 10);
  const column = (square - 1) % 10;
  return {x: row % 2 ? 9-column : column, y:9-row};
}
for (let square = 1; square <= 100; square++) {
  const cell = document.createElement("div");
  const {x,y} = coordinates(square);
  cell.style.gridArea = (y+1) + "/" + (x+1);
  cell.style.backgroundColor = ["#fff0bd","#eadff4","#cfeadd","#f7d5d1","#d8e9f4"][(square+x+2*y)%5];
  const number = document.createElement("span");
  number.textContent = square;
  const symbol = document.createElement("b");
  symbol.textContent = square === 1 ? "Start" : square === 100 ? "Finish" : boardThemes.get(square)?.[1] || "";
  if (square === 1 || square === 100) symbol.className = "end-label";
  cell.append(number,symbol);
  squares.append(cell);
}
const picker = byId("theme-picker");
themes.forEach(([name,icon,topic],index) => picker.add(new Option(icon + "  " + topic, String(index))));
function showTheme() {
  const theme = themes[Number(picker.value)];
  byId("theme-icon").textContent = theme[1];
  byId("theme-example").textContent = theme[4];
  if (!reducedMotion.matches) byId("theme-icon").animate([{transform:"scale(.7) rotate(-12deg)"},{transform:"scale(1) rotate(0deg)"}],{duration:340});
}
picker.addEventListener("change", showTheme);
showTheme();
function pawnStyle(index,square) {
  const {x,y} = coordinates(square);
  return {left:(10*x + (index ? 6 : 2))+"%", top:(10*y + 5)+"%"};
}
function resetGame() {
  player = 0; finished = false;
  positions.fill(1);
  pawns.forEach((pawn,index) => Object.assign(pawn.style,pawnStyle(index,1)));
  byId("pos-a").textContent = byId("pos-b").textContent = "1";
  byId("die-face").textContent = "⚀";
  byId("turn-title").textContent = "Grandparent goes first.";
  byId("turn-copy").textContent = "Roll the die to move your piece. Your grandchild takes the next turn.";
  byId("followup").hidden = true;
  byId("roll").textContent = "Roll the die";
  byId("roll").disabled = false;
}
async function roll() {
  if (moving || finished) return;
  moving = true;
  byId("roll").disabled = byId("reset-board").disabled = true;
  const value = 1 + Math.floor(Math.random()*6);
  const target = Math.min(100,positions[player]+value);
  const face = byId("die-face");
  face.textContent = String.fromCodePoint(0x267f+value);
  if (!reducedMotion.matches) face.animate([{transform:"rotate(-120deg) scale(.7)"},{transform:"rotate(12deg) scale(1.12)"},{transform:"rotate(0)"}],{duration:440});
  const pawn = pawns[player];
  if (reducedMotion.matches) Object.assign(pawn.style,pawnStyle(player,target));
  else {
    for (let square = positions[player]+1; square <= target; square++) {
      await jQuery(pawn).animate(pawnStyle(player,square),140,"swing").promise();
    }
  }
  positions[player] = target;
  byId(player ? "pos-b" : "pos-a").textContent = target;
  const theme = boardThemes.get(target);
  finished = target === 100;
  byId("turn-title").textContent = playerNames[player] + " rolled " + value + (finished ? " and reached Finish!" : " and landed on " + target + ".");
  byId("turn-copy").textContent = finished ? "Before you pack up, what did you learn about each other?" : theme ? theme[1]+" "+theme[4] : "An open square. Keep chatting, then pass the die.";
  byId("followup").hidden = !theme;
  if (theme) byId("followup").textContent = "Ask each other: “"+theme[5]+"”";
  player = 1-player;
  byId("roll").textContent = finished ? "Game complete" : playerNames[player] + " rolls";
  byId("roll").disabled = finished;
  byId("reset-board").disabled = false;
  moving = false;
}
byId("reset-board").addEventListener("click", resetGame);
byId("roll").addEventListener("click", roll);
resetGame();
document.querySelector(".tabletop").hidden = document.querySelector(".theme-lab").hidden = false;
