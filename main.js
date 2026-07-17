//create button
function getButton(text, className) {
  let button = document.createElement('button');
  button.classList.add(className);
  button.textContent = text;
  return button;
}

//add box
let addBox = document.createElement('div');
addBox.classList.add('add-box');

//input field
let studentInp = document.createElement('input');
studentInp.placeholder = 'Student name';
studentInp.classList.add('add-box__input');

//buttons of adding to houses
let frBtn = getButton('Forest Rangers', 'add-box__btn');
let ggBtn = getButton('Green Guardians', 'add-box__btn');
let skBtn = getButton('Sun Keepers', 'add-box__btn');
let wpBtn = getButton('Water Protectors', 'add-box__btn');

//get student item
function getStudent(name) {
  let studentItem = document.createElement('li');
  studentItem.classList.add('student-item');

  let nameSpan = document.createElement('span');
  nameSpan.textContent = name;

  let actionsBox = document.createElement('div');
  actionsBox.classList.add('student-item__actions');

  let editBtn = getButton('Edit', 'student-item__btn');
  editBtn.onclick = function () {
    let newName = prompt('new name', nameSpan.textContent);
    nameSpan.textContent = `${newName}`;
  };

  let removeBtn = getButton('Delete', 'student-item__btn');
  removeBtn.onclick = function () {
    studentItem.remove();
  };

  let moveBtn = getButton('Move', 'student-item__btn');
  moveBtn.onclick = function () {
    let house = prompt('Move to:Forest, Green, Sun, Water');
    if (house === 'Forest') {
      frList.append(studentItem);
    }
    if (house === 'Green') {
      ggList.append(studentItem);
    }
    if (house === 'Sun') {
      skList.append(studentItem);
    }
    if (house === 'Water') {
      wpList.append(studentItem);
    }
  };

  actionsBox.append(editBtn, removeBtn, moveBtn);
  studentItem.append(nameSpan, actionsBox);

  return studentItem;
}

//houses block
let housesBlock = document.createElement('div');
housesBlock.classList.add('houses-box');

let frList = document.createElement('ul');
frList.classList.add('list', 'list_forest');

let ggList = document.createElement('ul');
ggList.classList.add('list', 'list_green');

let skList = document.createElement('ul');
skList.classList.add('list', 'list_sun');

let wpList = document.createElement('ul');
wpList.classList.add('list', 'list_water');

// add action to houses buttons
frBtn.onclick = function () {
  let name = studentInp.value;

  let newStudent = getStudent(name);
  frList.append(newStudent);

  studentInp.value = '';
};

ggBtn.onclick = function () {
  let name = studentInp.value;

  let newStudent = getStudent(name);
  ggList.append(newStudent);

  studentInp.value = '';
};

skBtn.onclick = function () {
  let name = studentInp.value;

  let newStudent = getStudent(name);
  skList.append(newStudent);

  studentInp.value = '';
};

wpBtn.onclick = function () {
  let name = studentInp.value;

  let newStudent = getStudent(name);
  wpList.append(newStudent);

  studentInp.value = '';
};

//points box
let pointsBox = document.createElement('div');
pointsBox.classList.add('add-box');

//input field
let pointsInp = document.createElement('input');
pointsInp.placeholder = 'Add House points';
pointsInp.classList.add('add-box__input');

//buttons of adding to houses
let forestPoints = 0;
let greenPoints = 0;
let sunPoints = 0;
let waterPoints = 0;

let pfrBtn = getButton('Forest Rangers: 0', 'add-box__btn');
pfrBtn.onclick = function () {
  let points = Number(pointsInp.value);
  forestPoints += points;
  pfrBtn.textContent = `Forest Rangers: ${forestPoints}`;
  pointsInp.value = '';
};

let pggBtn = getButton('Green Guardians: 0', 'add-box__btn');
pggBtn.onclick = function () {
  let points = Number(pointsInp.value);
  greenPoints += points;
  pggBtn.textContent = `Green Guardians: ${greenPoints}`;
  pointsInp.value = '';
};

let pskBtn = getButton('Sun Keepers: 0', 'add-box__btn');
pskBtn.onclick = function () {
  let points = Number(pointsInp.value);
  sunPoints += points;
  pskBtn.textContent = `Forest Rangers: ${sunPoints}`;
  pointsInp.value = '';
};

let pwpBtn = getButton('Water Protectors: 0', 'add-box__btn');
pwpBtn.onclick = function () {
  let points = Number(pointsInp.value);
  waterPoints += points;
  pwpBtn.textContent = `Water Protectors: ${waterPoints}`;
  pointsInp.value = '';
};

housesBlock.append(frList, ggList, skList, wpList);
pointsBox.append(pointsInp, pfrBtn, pggBtn, pskBtn, pwpBtn);
addBox.append(studentInp, frBtn, ggBtn, skBtn, wpBtn);
document.body.append(addBox, housesBlock, pointsBox);
