// Firebase
const firebaseConfig = {
	apiKey: "AIzaSyAefqoYLExAqFKkGt0eNHq8v3WUZpaI-AY",
	authDomain: "buds-festive-tree.firebaseapp.com",
	databaseURL:
		"https://buds-festive-tree-default-rtdb.asia-southeast1.firebasedatabase.app",
	projectId: "buds-festive-tree",
	storageBucket: "buds-festive-tree.firebasestorage.app",
	messagingSenderId: "576081298849",
	appId: "1:576081298849:web:6843e7feea475f5e70f7e0",
};

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");

// HTML Constants
const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");

const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

// Variables
let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;

// Code
function showGift(gift) {
	const image = document.createElement("img");
	image.src = gift.picture;
	image.className = "gift";
	image.style.left = gift.x + "%";
	image.style.top = gift.y + "%";

	image.addEventListener("click", function () {
		readGift.src = gift.picture;
		readMessage.textContent = gift.message;
		readName.textContent = "from " + gift.name;
		readBox.showModal();
	});

	tree.appendChild(image);

	giftCount = giftCount + 1;
	count.textContent = "Ornaments: " + giftCount;
}

notebook.on("child_added", function (snapshot) {
	showGift(snapshot.val());
});

hangButton.addEventListener("click", function () {
	placing = true;
	tree.classList.add("placing");
	hint.hidden = false;
	hangButton.hidden = true;
	cancelButton.hidden = false;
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
	tapX = Math.round(((event.clientX - box.left) / box.width) * 100);
	tapY = Math.round(((event.clientY - box.top) / box.height) * 100);

	stopPlacing();
	writeBox.showModal();
});

form.addEventListener("submit", function (event) {
	event.preventDefault();
	const picture = form.querySelector("input[name='gift']:checked").value;

	notebook.push({
		name: nameInput.value.trim(),
		message: messageInput.value.trim(),
		picture: picture,
		x: tapX,
		y: tapY,
	});

	messageInput.value = "";
	writeBox.close();
});

formCancel.addEventListener("click", function () {
	writeBox.close();
});

closeButton.addEventListener("click", function () {
	readBox.close();
});
