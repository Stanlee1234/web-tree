const firebaseConfig = {
  apiKey: "AIzaSyDNkub-cKlBLvxQfGNYCNp7Wm8rtE1hCb4",
  authDomain: "chillyproductions-slle26.firebaseapp.com",
  databaseURL: "https://chillyproductions-slle26-default-rtdb.firebaseio.com",
  projectId: "chillyproductions-slle26",
  storageBucket: "chillyproductions-slle26.firebasestorage.app",
  messagingSenderId: "901205043177",
  appId: "1:123456789:web:85dcfbf9d24ffd48150d78",
  measurementId: "G-S6DEKJFXGJ"
};

const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formStatus = document.getElementById("formStatus");
const formCancel = document.getElementById("formCancel");

const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");
const status = document.getElementById("status");

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;

const giftFiles = new Set(["gift1.png", "gift2.png", "gift3.png"]);

if (typeof firebase === "undefined") {
  status.textContent = "Firebase could not load. Refresh the page to try again.";
  hangButton.disabled = true;
  throw new Error("Firebase SDK failed to load.");
}

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");

function showGift(gift) {
  if (
    !gift ||
    typeof gift.name !== "string" ||
    typeof gift.message !== "string" ||
    !giftFiles.has(gift.picture) ||
    !Number.isFinite(gift.x) ||
    !Number.isFinite(gift.y)
  ) {
    console.error("Ignoring invalid gift data:", gift);
    return;
  }

  const image = document.createElement("img");
  image.src = `images/${gift.picture}`;
  image.className = "gift";
  image.alt = `Gift from ${gift.name}`;
  image.style.left = `${gift.x}%`;
  image.style.top = `${gift.y}%`;

  image.addEventListener("click", function () {
    readGift.src = `images/${gift.picture}`;
    readMessage.textContent = gift.message;
    readName.textContent = "from " + gift.name;
    readBox.showModal();
  });

  tree.appendChild(image);

  giftCount = giftCount + 1;
  count.textContent = "gifts: " + giftCount;
}

notebook.on("child_added", function (snapshot) {
  showGift(snapshot.val());
}, function (error) {
  console.error("Could not load gifts:", error);
  status.textContent = `Could not load gifts: ${error.message}`;
});

hangButton.addEventListener("click", function () {
  placing = true;
  tree.classList.add("placing");
  hint.hidden = false;
  hangButton.hidden = true;
  cancelButton.hidden = false;
  status.textContent = "";
});

function stopPlacing() {
  placing = false;
  tree.classList.remove("placing");
  hint.hidden = true;
  hangButton.hidden = false;
  cancelButton.hidden = true;
}

cancelButton.addEventListener("click", stopPlacing);

tree.addEventListener("click", function (event) {
  if (!placing) return;

  const box = tree.getBoundingClientRect();
  tapX = Math.round((event.clientX - box.left) / box.width * 100);
  tapY = Math.round((event.clientY - box.top) / box.height * 100);

  if (tapX < 0 || tapX > 100 || tapY < 0 || tapY > 100) return;

  stopPlacing();
  writeBox.showModal();
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const selectedGift = form.querySelector("input[name='gift']:checked");
  const name = nameInput.value.trim();
  const message = messageInput.value.trim();

  if (!selectedGift || !giftFiles.has(selectedGift.value) || !name || !message) {
    formStatus.textContent = "Choose a gift and enter your name and message.";
    return;
  }

  formStatus.textContent = "";
  notebook.push({
    name,
    message,
    picture: selectedGift.value,
    x: tapX,
    y: tapY
  }).then(function () {
    messageInput.value = "";
    writeBox.close();
  }).catch(function (error) {
    console.error("Could not save gift:", error);
    formStatus.textContent = `Could not save your gift: ${error.message}`;
  });
});

formCancel.addEventListener("click", function () {
  writeBox.close();
});

closeButton.addEventListener("click", function () {
  readBox.close();
});
