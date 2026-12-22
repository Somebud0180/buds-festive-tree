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
const treeImage = document.getElementById("treeimg");
const treeOut = document.getElementById("treeout");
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
let opaqueBounds;

// Code
function getOpaqueBounds() {
	if (opaqueBounds) return opaqueBounds;

	const canvas = document.createElement("canvas");
	canvas.width = treeImage.naturalWidth;
	canvas.height = treeImage.naturalHeight;
	const context = canvas.getContext("2d", { willReadFrequently: true });

	if (!context || !canvas.width || !canvas.height) {
		throw new Error("Unable to read the tree image bounds.");
	}

	context.drawImage(treeImage, 0, 0);
	const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
	let left = canvas.width;
	let top = canvas.height;
	let right = 0;
	let bottom = 0;

	for (let y = 0; y < canvas.height; y++) {
		for (let x = 0; x < canvas.width; x++) {
			if (pixels[(y * canvas.width + x) * 4 + 3] === 0) continue;

			left = Math.min(left, x);
			top = Math.min(top, y);
			right = Math.max(right, x + 1);
			bottom = Math.max(bottom, y + 1);
		}
	}

	if (right === 0 || bottom === 0) {
		throw new Error("The tree image has no visible pixels.");
	}

	opaqueBounds = { left, top, right, bottom, pixels };
	return opaqueBounds;
}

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
	treeOut.style.opacity = "1";
	hint.hidden = false;
	hangButton.hidden = true;
	cancelButton.hidden = false;
});

function stopPlacing() {
	placing = false;
	treeOut.style.opacity = "0";
	hint.hidden = true;
	hangButton.hidden = false;
	cancelButton.hidden = true;
}

cancelButton.addEventListener("click", stopPlacing);

tree.addEventListener("click", function (event) {
	if (!placing) return;

	const box = tree.getBoundingClientRect();
	const bounds = getOpaqueBounds();
	const scaleX = box.width / treeImage.naturalWidth;
	const scaleY = box.height / treeImage.naturalHeight;
	const pixelX = Math.floor((event.clientX - box.left) / scaleX);
	const pixelY = Math.floor((event.clientY - box.top) / scaleY);
	if (
		pixelX < 0 ||
		pixelX >= treeImage.naturalWidth ||
		pixelY < 0 ||
		pixelY >= treeImage.naturalHeight ||
		bounds.pixels[(pixelY * treeImage.naturalWidth + pixelX) * 4 + 3] === 0
	) {
		return;
	}

	const halfGiftSize = (box.width * 0.1) / 2;
	const x = Math.min(
		Math.max(event.clientX - box.left, bounds.left * scaleX + halfGiftSize),
		bounds.right * scaleX - halfGiftSize,
	);
	const y = Math.min(
		Math.max(event.clientY - box.top, bounds.top * scaleY + halfGiftSize),
		bounds.bottom * scaleY - halfGiftSize,
	);
	tapX = (x / box.width) * 100;
	tapY = (y / box.height) * 100;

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
