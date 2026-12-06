// ========================================
// GOOGLE APPS SCRIPT API
// ========================================

const API_URL = "./data.json";

const REFRESH_INTERVAL = 300000;

// ========================================
// ECO HOUSES
// ========================================

const houses = [
  {
    name: 'Forest Rangers',
    className: 'list_forest',
    image: 'img/forest_rangers.png',
  },

  {
    name: 'Green Guardians',
    className: 'list_green',
    image: 'img/green_guardians.png',
  },

  {
    name: 'Sun Keepers',
    className: 'list_sun',
    image: 'img/sun_keepers.png',
  },

  {
    name: 'Water Protectors',
    className: 'list_water',
    image: 'img/water_protectors.png',
  },
];

// ========================================
// UNIVERSAL ELEMENT FUNCTION
// ========================================

function getElement(tag, className, text = '') {
  const element = document.createElement(tag);

  element.className = className;
  element.textContent = text;

  return element;
}

// ========================================
// MAIN CONTAINER
// ========================================

const app = getElement('main', 'app');

// ========================================
// PAGE HEADER
// ========================================

const header = getElement('header', 'header');

const schoolLogo = document.createElement("img");

schoolLogo.src = "img/ISP LOGO.png";
schoolLogo.alt = "ISP School Logo";
schoolLogo.className = "school-logo";

const schoolLabel = getElement(
  'p',
  'school-label',
  'INTERNATIONAL SCHOOL OF PHUKET',
);

const title = getElement('h1', 'title', 'Eco Houses Cup');

const subtitle = getElement(
  'p',
  'subtitle',
  'Every action makes a difference!',
);

header.append(
  schoolLogo,
  schoolLabel,
  title,
  subtitle
);

// ========================================
// HOUSES CONTAINER
// ========================================

const housesBlock = getElement('section', 'houses-box');

const houseCards = Object.create(null);

// ========================================
// CREATE LIQUID
// ========================================

function getLiquid() {
  const liquid = getElement('div', 'house-liquid');

  liquid.setAttribute('aria-hidden', 'true');

  const waveFront = getElement('div', 'liquid-wave liquid-wave-front');

  const waveBack = getElement('div', 'liquid-wave liquid-wave-back');

  liquid.append(waveBack, waveFront);

  // Create animated bubbles

  for (let i = 0; i < 8; i++) {
    const bubble = getElement('span', 'bubble');

    const size = Math.random() * 14 + 6;

    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;

    bubble.style.left = `${Math.random() * 90 + 5}%`;

    bubble.style.animationDuration = `${Math.random() * 5 + 5}s`;

    bubble.style.animationDelay = `${-Math.random() * 10}s`;

    liquid.append(bubble);
  }

  return liquid;
}

// ========================================
// CREATE HOUSE CARD
// ========================================

function getHouseCard(house) {
  const card = getElement('article', `house-card ${house.className}`);

  // LIQUID BACKGROUND

  const liquid = getLiquid();

  // CARD CONTENT

  const content = getElement('div', 'house-content');

  // RANK

  const rank = getElement('div', 'house-rank', 'RANK —');

  // LOGO

  const logoBox = getElement('div', 'house-logo-box');

  const logo = document.createElement('img');

  logo.src = house.image;
  logo.alt = house.name;
  logo.className = 'house-logo';

  logoBox.append(logo);

  // HOUSE NAME

  const name = getElement('h2', 'house-name', house.name);

  // ECO POINTS

  const pointsBox = getElement('div', 'points-box');

  const points = getElement('div', 'house-points', '—');

  const pointsLabel = getElement('p', 'points-label', 'ECO POINTS');

  pointsBox.append(points, pointsLabel);

  // HOUSE STATISTICS

  const stats = getElement('div', 'house-stats');

  // WEEKLY POINTS

  const weeklyBox = getElement('div', 'stat-box');

  const weekly = getElement('div', 'stat-value weekly-points', '—');

  const weeklyLabel = getElement('p', 'stat-label', 'THIS WEEK');

  weeklyBox.append(weekly, weeklyLabel);

  // NUMBER OF STUDENTS

  const studentsBox = getElement('div', 'stat-box');

  const students = getElement('div', 'stat-value house-students', '—');

  const studentsLabel = getElement('p', 'stat-label', 'STUDENTS');

  studentsBox.append(students, studentsLabel);

  stats.append(weeklyBox, studentsBox);

  // ADD CONTENT

  content.append(rank, logoBox, name, pointsBox, stats);

  card.append(liquid, content);

  // SAVE ELEMENT REFERENCES

  houseCards[house.name] = {
    card,
    rank,
    points,
    weekly,
    students,
    liquid,
  };

  return card;
}

// ========================================
// CREATE FOUR HOUSE CARDS
// ========================================

for (const house of houses) {
  const card = getHouseCard(house);

  housesBlock.append(card);
}

// ========================================
// PAGE FOOTER
// ========================================

const footer = getElement('footer', 'footer');

const statusBox = getElement('div', 'status-box');

const statusDot = getElement('span', 'status-dot loading');

const status = getElement(
  'p',
  'sync-status',
  'Connecting to Google Classroom...',
);

status.setAttribute('role', 'status');

statusBox.append(statusDot, status);

// AUTO UPDATE INFORMATION

const autoUpdateInfo = getElement(
  'p',
  'auto-update-info',
  'Automatically synchronised with Google Classroom',
);

// REFRESH BUTTON

const refreshBtn = getElement('button', 'refresh-btn', '↻ Refresh data');

refreshBtn.type = 'button';

refreshBtn.addEventListener('click', loadEcoPoints);

footer.append(statusBox, autoUpdateInfo, refreshBtn);

// ========================================
// BUILD PAGE
// ========================================

app.append(header, housesBlock, footer);

document.body.append(app);

// ========================================
// FORMAT POINTS
// ========================================

function formatPoints(value) {
  return Math.round(Number(value)).toLocaleString("en-GB");
}

// ========================================
// FORMAT WEEKLY POINTS
// ========================================

function formatWeeklyPoints(value) {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  const number = Math.round(Number(value));

  if (number > 0) {
    return `+${formatPoints(number)}`;
  }

  return formatPoints(number === 0 ? 0 : number);
}
// ========================================
// VALIDATE API DATA
// ========================================

function validateData(data) {
  if (!data || !Array.isArray(data.houses)) {
    throw new Error('Invalid API response.');
  }

  if (data.houses.length !== 4) {
    throw new Error('Expected four Eco Houses.');
  }

  const receivedNames = new Set();

  for (const house of data.houses) {
    if (!Object.prototype.hasOwnProperty.call(houseCards, house.name)) {
      throw new Error('Unknown Eco House: ' + house.name);
    }

    if (receivedNames.has(house.name)) {
      throw new Error('Duplicate Eco House.');
    }

    receivedNames.add(house.name);

    if (!Number.isFinite(house.totalPoints)) {
      throw new Error('Invalid Eco Points.');
    }

    if (!Number.isInteger(house.rank) || house.rank < 1 || house.rank > 4) {
      throw new Error('Invalid house rank.');
    }

    if (!Number.isInteger(house.students) || house.students < 0) {
      throw new Error('Invalid student count.');
    }

    if (
      house.weeklyPoints !== null &&
      house.weeklyPoints !== undefined &&
      house.weeklyPoints !== '' &&
      !Number.isFinite(house.weeklyPoints)
    ) {
      throw new Error('Invalid weekly points.');
    }
  }
}


// ========================================
// ECO CHAMPION POPUP
// ========================================

const CHAMPION_DURATION = 15000;
const CHAMPION_DELAY = 1500;

let championTimer;
let championResolve = null;

const championOverlay = getElement(
  "div",
  "champion-overlay"
);

const championCard = getElement(
  "div",
  "champion-card"
);

championCard.setAttribute("role", "dialog");
championCard.setAttribute("aria-modal", "true");
championCard.setAttribute("aria-label", "Eco Champion");

const championClose = getElement(
  "button",
  "champion-close",
  "×"
);

championClose.setAttribute("aria-label", "Close");

const championTrophy = getElement(
  "div",
  "champion-trophy",
  "🏆"
);

const championTitle = getElement(
  "h2",
  "champion-title",
  "Eco Champion"
);

const championPhoto = document.createElement("img");

championPhoto.className = "champion-photo";

const championName = getElement(
  "h3",
  "champion-name"
);

const championClass = getElement(
  "p",
  "champion-class"
);

const championHouse = getElement(
  "div",
  "champion-house"
);

const championHouseLogo = document.createElement("img");

championHouseLogo.className =
  "champion-house-logo";

const championHouseName = getElement(
  "span",
  "champion-house-name"
);

championHouse.append(
  championHouseLogo,
  championHouseName
);

const championPoints = getElement(
  "div",
  "champion-points"
);

const championPointsLabel = getElement(
  "p",
  "champion-points-label",
  "ECO POINTS"
);

const championMessage = getElement(
  "p",
  "champion-message",
  "Small actions. Big impact. Inspiring change."
);

const championButton = getElement(
  "button",
  "champion-button",
  "Congratulations!"
);

championCard.append(
  championClose,
  championTrophy,
  championTitle,
  championPhoto,
  championName,
  championClass,
  championHouse,
  championPoints,
  championPointsLabel,
  championMessage,
  championButton
);

championOverlay.append(championCard);

document.body.append(championOverlay);


// SHOW CHAMPION

function showChampion(student) {

  if (!student || !student.name) return;

  clearTimeout(championTimer);

  championName.textContent = student.name;

  championClass.textContent =
    student.className || "";

  championPhoto.hidden = !student.photo;

  championPhoto.onerror = () => {
    championPhoto.hidden = true;
  };

  if (student.photo) {
    championPhoto.src = student.photo;
    championPhoto.alt = student.name;
  } else {
    championPhoto.removeAttribute("src");
  }

  championHouseName.textContent =
    student.house || "";

  championPoints.textContent =
    formatPoints(student.points);

  const house = houses.find(
    h => h.name === student.house
  );

  championHouseLogo.hidden = !house;

  if (house) {
    championHouseLogo.src = house.image;
    championHouseLogo.alt = house.name;
  }

  championOverlay.classList.add("active");

  championClose.focus();

  createChampionConfetti();

  championTimer = setTimeout(
  closeChampion,
  CHAMPION_DURATION
  );
}


// CLOSE CHAMPION


function closeChampion() {

  clearTimeout(championTimer);

  championOverlay.classList.remove("active");

  championOverlay
    .querySelectorAll(".champion-confetti")
    .forEach(element => element.remove());

  if (championResolve) {

    const resolve = championResolve;

    championResolve = null;

    resolve();
  }

  if (!refreshBtn.disabled) {

    refreshBtn.focus();

  }
}


// ========================================
// REVEAL ALL ECO CHAMPIONS
// ========================================

async function revealEcoChampions(champions) {

  if (
    !Array.isArray(champions) ||
    champions.length === 0
  ) {
    return;
  }

  const validChampions = champions.filter(

    student =>
      student &&
      student.name &&
      Number.isFinite(student.points) &&
      student.points > 0

  );

  if (validChampions.length === 0) {
    return;
  }

  status.textContent =
    "Revealing our Eco Champion...";

  await sleep(CHAMPION_DELAY);

  for (const student of validChampions) {

    await new Promise(resolve => {

      championResolve = resolve;

      showChampion(student);

    });

    await sleep(700);
  }
}


// ========================================
// CHAMPION POPUP CONTROLS
// ========================================

championClose.addEventListener(
  "click",
  closeChampion
);

championButton.addEventListener(
  "click",
  closeChampion
);

championOverlay.addEventListener(
  "click",
  event => {
    if (event.target === championOverlay) {
      closeChampion();
    }
  }
);

document.addEventListener(
  "keydown",
  event => {
    if (
      event.key === "Escape" &&
      championOverlay.classList.contains("active")
    ) {
      closeChampion();
    }
  }
);


// CONFETTI

function createChampionConfetti() {

  championOverlay
    .querySelectorAll(".champion-confetti")
    .forEach(element => element.remove());

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) return;

  const colors = [
    "#D4AF37",
    "#FACC15",
    "#84CC16",
    "#6F4E37",
    "#FFFFFF"
  ];

  for (let i = 0; i < 70; i++) {

    const particle = getElement(
      "span",
      "champion-confetti"
    );

    particle.style.left =
      `${Math.random() * 100}%`;

    particle.style.background =
      colors[Math.floor(
        Math.random() * colors.length
      )];

    particle.style.animationDuration =
      `${3 + Math.random() * 4}s`;

    particle.style.animationDelay =
      `${Math.random() * 2}s`;

    championOverlay.append(particle);

    particle.addEventListener(
      "animationend",
      () => particle.remove()
    );
  }
}


// ========================================
// ANIMATED ECO HOUSES REVEAL
// ========================================

const ANIMATION_DURATION = 8000;
const RESET_DELAY = 1000;
const RANK_DELAY = 1500;


function sleep(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}


// SMOOTH ANIMATION CURVE

function easeInOutCubic(t) {

  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}


// REVEAL ECO POINTS

async function animateEcoHouses(data) {

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const maxPoints = Math.max(
    0,
    ...data.houses.map(
      house => house.totalPoints
    )
  );


  // RESET ALL CARDS

  for (const house of data.houses) {

    const elements = houseCards[house.name];

    elements.card.classList.remove(
      "house-leader",
      "rank-revealed",
      "points-counting"
    );

    elements.rank.textContent = "RANK ?";

    elements.points.textContent = "0";

    elements.weekly.classList.remove(
      "positive",
      "negative"
    );

    elements.weekly.textContent =
      house.weeklyPoints == null
        ? "—"
        : "0";

    elements.students.textContent =
      house.students;

    elements.liquid.classList.add(
      "animated-liquid"
    );

    elements.liquid.classList.add("empty");

    elements.liquid.style.height = "0%";
  }


  status.textContent =
    "Preparing Eco Houses results...";

  if (!reduceMotion) {
    await sleep(RESET_DELAY);
  }


  // ANIMATE LIQUID AND COUNTERS

  status.textContent =
    "Revealing Eco Houses points...";


  await new Promise(resolve => {

    let startTime = null;

    function animate(timestamp) {

      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;

      const progress = reduceMotion
        ? 1
        : Math.min(
            elapsed / ANIMATION_DURATION,
            1
          );

      const easedProgress =
        easeInOutCubic(progress);


      for (const house of data.houses) {

        const elements =
          houseCards[house.name];


        // ECO POINTS COUNTER

        const currentPoints =
          house.totalPoints * easedProgress;

        elements.points.textContent =
          formatPoints(currentPoints);


        // WEEKLY POINTS COUNTER

        if (house.weeklyPoints != null) {

          const currentWeekly =
            house.weeklyPoints *
            easedProgress;

          elements.weekly.textContent =
            formatWeeklyPoints(
              currentWeekly
            );
        }


        // LIQUID LEVEL

        const targetFill = maxPoints > 0
          ? Math.max(
              0,
              Math.min(
                100,
                house.totalPoints /
                maxPoints * 100
              )
            )
          : 0;

        const currentFill =
          targetFill * easedProgress;

        elements.liquid.style.height =
          `${currentFill}%`;

        elements.liquid.classList.toggle(
          "empty",
          currentFill === 0
        );
      }


      if (progress < 1) {

        requestAnimationFrame(animate);

      } else {

        resolve();
      }
    }

    requestAnimationFrame(animate);
  });

// ========================================
// REVEAL RANKS FROM LAST TO FIRST
// ========================================
  const rankedHouses = [...data.houses]
    .sort((a, b) => b.rank - a.rank);

  status.textContent =
    "Revealing house rankings...";


  for (const house of rankedHouses) {

    const elements =
      houseCards[house.name];

    elements.rank.textContent =
      `RANK #${house.rank}`;

    elements.card.classList.add(
      "rank-revealed"
    );

    elements.weekly.classList.toggle(
      "positive",
      house.weeklyPoints > 0
    );

    elements.weekly.classList.toggle(
      "negative",
      house.weeklyPoints < 0
    );

    elements.liquid.classList.remove(
      "animated-liquid"
    );


    // HIGHLIGHT WINNER

    if (
      house.rank === 1 &&
      house.totalPoints > 0
    ) {

      elements.card.classList.add(
        "house-leader"
      );
    }

    if (!reduceMotion) {
      await sleep(RANK_DELAY);
    }
  }
}


// ========================================
// WINNING HOUSE CELEBRATION
// ========================================

const WINNER_DURATION = 5000;

async function celebrateWinningHouse(data) {

  const winners = data.houses.filter(
    house =>
      house.rank === 1 &&
      house.totalPoints > 0
  );

  if (winners.length === 0) return;

  const winnerNames = winners
    .map(house => house.name)
    .join(" & ");

  status.textContent =
    `🏆 Congratulations, ${winnerNames}!`;

  housesBlock.classList.add("celebrating");

  for (const house of winners) {

    houseCards[house.name].card.classList.add(
      "celebrating-winner"
    );
  }

  await sleep(WINNER_DURATION);

  for (const house of winners) {

    houseCards[house.name].card.classList.remove(
      "celebrating-winner"
    );
  }

  housesBlock.classList.remove("celebrating");
}


// ========================================
// LOAD GOOGLE SHEETS DATA
// ========================================

let isLoading = false;

async function loadEcoPoints() {

  if (isLoading) return;

  isLoading = true;

  refreshBtn.disabled = true;
  refreshBtn.textContent = "Updating...";

  statusDot.className = "status-dot loading";

  status.textContent =
    "Loading Eco Houses data...";

  try {

    const response = await fetch(
      API_URL,
      {
        method: "GET",
        cache: "no-store"
      }
    );

    if (!response.ok) {
      throw new Error(
        "HTTP error: " + response.status
      );
    }

    const data = await response.json();

    validateData(data);


    // ANIMATED HOUSE REVEAL

await animateEcoHouses(data);


// WINNING HOUSE CELEBRATION

await celebrateWinningHouse(data);


// ECO CHAMPION CELEBRATION

await revealEcoChampions(data.champions);


    // SUCCESS STATUS

    statusDot.className =
      "status-dot online";

    status.textContent =
      `Last updated: ${
        data.lastUpdated || "Not available"
      }`;

  } catch (error) {

    console.error(
      "Eco Houses API error:",
      error
    );

    statusDot.className =
      "status-dot offline";

    status.textContent =
      "Unable to update data. Please try again.";

  } finally {

    isLoading = false;

    refreshBtn.disabled = false;

    refreshBtn.textContent =
      "↻ Refresh data";
  }
}


// ========================================
// INITIAL LOAD
// ========================================

loadEcoPoints();


// ========================================
// AUTOMATIC REFRESH EVERY 5 MINUTES
// ========================================

setInterval(
  loadEcoPoints,
  REFRESH_INTERVAL
);

