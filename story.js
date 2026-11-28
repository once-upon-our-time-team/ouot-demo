const scenes = [
  ["A one-word answer", "Grandma asks how the week went. Her granddaughter keeps walking. Both are here, but the conversation has barely begun.", "Good.", "Granddaughter", "A girl walks past as her grandmother asks about her day."],
  ["A game for two", "They enter their names, ages and interests on the tablet, then lay out the game board, pieces and die.", "", "", "Grandmother and granddaughter set up the tablet and board game."],
  ["The Christmas square", "A roll of the die lands them on Christmas. The robot invites both players to recall a food or drink.", "Hot chocolate!", "Granddaughter", "The child points to a holiday space while the robot sits between the players."],
  ["Two gingerbread houses", "Hot chocolate reminds the child of decorating with her brother. Grandma remembers building a gingerbread house with friends at the community centre.", "We used sweets for windows.", "Grandma", "Thought bubbles show the gingerbread houses each player remembers."],
  ["A question for each other", "The robot invites a question. Grandma wants to know how her granddaughter made the icing so colourful.", "We put icing in separate bowls and mixed a different food colouring into each one.", "Granddaughter", "Grandmother and child talk across the table as the robot listens."],
  ["A plan takes shape", "After a pause, the robot asks if they would like to make a house together. They imagine a rainbow roof, a snowman and a path.", "I’d love to. I’ll add a chocolate-button path.", "Grandma", "The pair imagine a new gingerbread house together."],
  ["Their ideas in one picture", "At the end of the game, the tablet shows an illustration combining the details they each contributed.", "Our rainbow roof and chocolate path!", "Granddaughter", "The robot and family look at a tablet showing their gingerbread design."],
  ["Later, in Grandma’s kitchen", "The board game is put away. As they decorate their house, each has something to teach the other.", "Grandma, can you show me how to make the thick icing?", "Granddaughter", "Grandmother and granddaughter decorate a real gingerbread house together."]
];
let current = 0;
const byId = id => document.getElementById(id);
function renderScene(index) {
  current = index;
  const [title, narration, quote, speaker, alt] = scenes[index];
  byId("drawing").src = "assets/scene-" + (index + 1) + ".webp";
  byId("drawing").alt = alt;
  byId("progress").textContent = "Scene " + (index + 1) + " of " + scenes.length;
  byId("scene-title").textContent = title;
  byId("narration").textContent = narration;
  byId("quote").textContent = quote ? "“" + quote + "”" : "";
  byId("quote").hidden = !quote;
  byId("speaker").textContent = speaker;
  byId("prev").disabled = index === 0;
  byId("next").disabled = index === scenes.length - 1;
}
byId("prev").addEventListener("click", () => renderScene(current - 1));
byId("next").addEventListener("click", () => renderScene(current + 1));
document.querySelector(".controls").hidden = false;

const track = document.querySelector(".scene-track");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function updateReader() {
  for (const [index, button] of Array.from(track.children).entries()) {
    button.setAttribute("aria-current", String(index === current));
  }
  if (!reducedMotion.matches) {
    for (const element of [byId("drawing"), document.querySelector(".reader article")]) {
      element.animate([{opacity:.45, transform:"translateY(7px)"}, {opacity:1, transform:"none"}], {duration:280});
    }
  }
}
scenes.forEach(([title], index) => {
  const button = document.createElement("button");
  button.setAttribute("aria-label", "Scene " + (index + 1) + ": " + title);
  button.setAttribute("aria-current", String(index === current));
  button.addEventListener("click", () => { renderScene(index); updateReader(); });
  track.append(button);
});
byId("prev").addEventListener("click", updateReader);
byId("next").addEventListener("click", updateReader);
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("arrived");
        observer.unobserve(entry.target);
      }
    }
  }, {threshold:0.2});
  document.querySelectorAll(".detail h2,.research h2,.names").forEach(element => observer.observe(element));
}

const choices = document.querySelectorAll("[data-choice]");
for (const button of choices) {
  byId(button.getAttribute("aria-controls")).hidden = true;
  button.addEventListener("click", () => {
    for (const option of choices) {
      const active = option === button;
      option.setAttribute("aria-expanded", String(active));
      byId(option.getAttribute("aria-controls")).hidden = !active;
    }
    if (!reducedMotion.matches) {
      const tilt = button.dataset.choice === "cue" ? 9 : -9;
      document.querySelector(".littlebot").animate(
        [{transform:"rotate(0)"}, {transform:"rotate(" + tilt + "deg)"}, {transform:"rotate(0)"}],
        {duration:620, easing:"ease-in-out"}
      );
    }
  });
}
if ("IntersectionObserver" in window) {
  const chapters = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("seen");
        chapters.unobserve(entry.target);
      }
    }
  }, {threshold:0.12});
  document.querySelectorAll(".format,.formats article,.decision,.boundaries,.roadmap li").forEach(section => chapters.observe(section));
}
