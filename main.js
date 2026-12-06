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
  return Number(value).toLocaleString('en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

// ========================================
// FORMAT WEEKLY POINTS
// ========================================

function formatWeeklyPoints(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const number = Number(value);

  if (number > 0) {
    return `+${formatPoints(number)}`;
  }

  return formatPoints(number);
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
// LOAD GOOGLE SHEETS DATA
// ========================================

let isLoading = false;

async function loadEcoPoints() {
  if (isLoading) return;

  isLoading = true;

  refreshBtn.disabled = true;
  refreshBtn.textContent = 'Updating...';

  statusDot.className = 'status-dot loading';

  status.textContent = 'Updating Eco Houses data...';

  try {
    if (API_URL === 'YOUR_WEB_APP_URL') {
      throw new Error('Google Apps Script URL is not configured.');
    }

    const response = await fetch(API_URL, {
      method: 'GET',
      cache: 'no-store',
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error('HTTP error: ' + response.status);
    }

    const data = await response.json();

    validateData(data);

    // FIND THE LEADING HOUSE

    const maxPoints = Math.max(
      0,
      ...data.houses.map((house) => house.totalPoints),
    );

    // UPDATE ALL HOUSE CARDS

    for (const house of data.houses) {
      const elements = houseCards[house.name];

      // RANK

      elements.rank.textContent = `RANK #${house.rank}`;

      // ECO POINTS

      elements.points.textContent = formatPoints(house.totalPoints);

      // NUMBER OF STUDENTS

      elements.students.textContent = house.students;

      // WEEKLY POINTS

      elements.weekly.textContent = formatWeeklyPoints(house.weeklyPoints);

      elements.weekly.classList.toggle('negative', house.weeklyPoints < 0);

      elements.weekly.classList.toggle('positive', house.weeklyPoints > 0);

      // LIQUID LEVEL

      let fillLevel = 0;

      if (maxPoints > 0) {
        fillLevel = (house.totalPoints / maxPoints) * 100;
      }

      fillLevel = Math.max(0, Math.min(100, fillLevel));

      elements.liquid.style.height = `${fillLevel}%`;

      elements.liquid.classList.toggle('empty', fillLevel === 0);

      // HIGHLIGHT THE LEADING HOUSE

      elements.card.classList.toggle(
        'house-leader',
        house.rank === 1 && house.totalPoints > 0,
      );
    }

    // SUCCESS STATUS

    statusDot.className = 'status-dot online';

    status.textContent = `Last updated: ${data.lastUpdated || 'Not available'}`;
  } catch (error) {
    console.error('Eco Houses API error:', error);

    statusDot.className = 'status-dot offline';

    status.textContent = 'Unable to update data. Please try again.';
  } finally {
    isLoading = false;

    refreshBtn.disabled = false;

    refreshBtn.textContent = '↻ Refresh data';
  }
}

// ========================================
// INITIAL LOAD
// ========================================

loadEcoPoints();

// ========================================
// AUTOMATIC REFRESH EVERY 5 MINUTES
// ========================================

setInterval(loadEcoPoints, REFRESH_INTERVAL);
