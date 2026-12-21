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

// Keep Safari's browser chrome in sync with the colors visible at each edge.
const themeColor = document.querySelector('meta[name="theme-color"]');
const edgeTop = document.querySelector(".edge-top");
const edgeBottom = document.querySelector(".edge-bottom");
const rootStyle = document.documentElement.style;
const originalThemeColor = themeColor.getAttribute("content");
const originalTopColor = rootStyle.getPropertyValue("--edge-top-background");
const originalTopPriority = rootStyle.getPropertyPriority("--edge-top-background");
const originalBottomColor = rootStyle.getPropertyValue(
	"--edge-bottom-background",
);
const originalBottomPriority = rootStyle.getPropertyPriority(
	"--edge-bottom-background",
);
let backgroundPixels;
let backgroundWidth;
let backgroundHeight;
let paletteFrame = 0;
let paletteActive = false;
let resizeObserver;
let currentTopColor;
let currentBottomColor;

function sampleBackgroundColor(
	localY,
	areaWidth,
	scale,
	offsetX,
	offsetY,
) {
	const imageY = Math.max(
		0,
		Math.min(
			backgroundHeight - 1,
			Math.floor((localY - offsetY) / scale),
		),
	);
	let red = 0;
	let green = 0;
	let blue = 0;
	const sampleCount = 48;

	for (let index = 0; index < sampleCount; index += 1) {
		const localX = areaWidth * (0.25 + (0.5 * (index + 0.5)) / sampleCount);
		const imageX = Math.max(
			0,
			Math.min(
				backgroundWidth - 1,
				Math.floor((localX - offsetX) / scale),
			),
		);
		const pixelIndex = (imageY * backgroundWidth + imageX) * 4;
		red += backgroundPixels[pixelIndex];
		green += backgroundPixels[pixelIndex + 1];
		blue += backgroundPixels[pixelIndex + 2];
	}

	return `rgb(${Math.round(red / sampleCount)}, ${Math.round(
		green / sampleCount,
	)}, ${Math.round(blue / sampleCount)})`;
}

function applyEdgePalette() {
	paletteFrame = 0;
	if (!paletteActive || !backgroundPixels) return;

	const bodyRect = document.body.getBoundingClientRect();
	const areaWidth = document.body.clientWidth;
	const areaHeight = bodyRect.height;
	if (!areaWidth || !areaHeight) return;

	const scale = Math.max(
		areaWidth / backgroundWidth,
		areaHeight / backgroundHeight,
	);
	const imageWidth = backgroundWidth * scale;
	const imageHeight = backgroundHeight * scale;
	const offsetX = (areaWidth - imageWidth) / 2;
	const offsetY = (areaHeight - imageHeight) / 2;
	const topY = edgeTop.getBoundingClientRect().bottom - bodyRect.top;
	const bottomY = edgeBottom.getBoundingClientRect().top - bodyRect.top;
	const topColor = sampleBackgroundColor(
		topY,
		areaWidth,
		scale,
		offsetX,
		offsetY,
	);
	const bottomColor = sampleBackgroundColor(
		bottomY,
		areaWidth,
		scale,
		offsetX,
		offsetY,
	);

	if (topColor !== currentTopColor) {
		rootStyle.setProperty("--edge-top-background", topColor);
		themeColor.setAttribute("content", topColor);
		currentTopColor = topColor;
	}
	if (bottomColor !== currentBottomColor) {
		rootStyle.setProperty("--edge-bottom-background", bottomColor);
		currentBottomColor = bottomColor;
	}
}

function scheduleEdgePaletteUpdate() {
	if (!paletteActive || paletteFrame) return;
	paletteFrame = window.requestAnimationFrame(applyEdgePalette);
}

function restoreInlineProperty(property, value, priority) {
	if (value) {
		rootStyle.setProperty(property, value, priority);
	} else {
		rootStyle.removeProperty(property);
	}
}

function stopEdgePaletteUpdates() {
	if (!paletteActive) return;
	paletteActive = false;
	window.cancelAnimationFrame(paletteFrame);
	paletteFrame = 0;
	window.removeEventListener("scroll", scheduleEdgePaletteUpdate);
	window.removeEventListener("resize", scheduleEdgePaletteUpdate);
	window.visualViewport?.removeEventListener(
		"resize",
		scheduleEdgePaletteUpdate,
	);
	window.visualViewport?.removeEventListener(
		"scroll",
		scheduleEdgePaletteUpdate,
	);
	resizeObserver?.disconnect();
	resizeObserver = undefined;

	restoreInlineProperty(
		"--edge-top-background",
		originalTopColor,
		originalTopPriority,
	);
	restoreInlineProperty(
		"--edge-bottom-background",
		originalBottomColor,
		originalBottomPriority,
	);
	if (originalThemeColor === null) {
		themeColor.removeAttribute("content");
	} else {
		themeColor.setAttribute("content", originalThemeColor);
	}
	currentTopColor = undefined;
	currentBottomColor = undefined;
}

function startEdgePaletteUpdates() {
	if (paletteActive) return;
	paletteActive = true;
	window.addEventListener("scroll", scheduleEdgePaletteUpdate, {
		passive: true,
	});
	window.addEventListener("resize", scheduleEdgePaletteUpdate);
	window.visualViewport?.addEventListener(
		"resize",
		scheduleEdgePaletteUpdate,
	);
	window.visualViewport?.addEventListener(
		"scroll",
		scheduleEdgePaletteUpdate,
	);
	resizeObserver = new ResizeObserver(scheduleEdgePaletteUpdate);
	resizeObserver.observe(document.body);
	scheduleEdgePaletteUpdate();
}

window.addEventListener("pagehide", stopEdgePaletteUpdates);
window.addEventListener("pageshow", startEdgePaletteUpdates);
startEdgePaletteUpdates();

const backgroundImage = new Image();
backgroundImage.src = new URL("background.png", document.baseURI).href;
backgroundImage
	.decode()
	.then(() => {
		const canvas = document.createElement("canvas");
		backgroundWidth = canvas.width = backgroundImage.naturalWidth;
		backgroundHeight = canvas.height = backgroundImage.naturalHeight;
		const context = canvas.getContext("2d", { willReadFrequently: true });
		if (!context) {
			console.error("Could not create a canvas to sample the page background.");
			return;
		}
		context.drawImage(backgroundImage, 0, 0);
		backgroundPixels = context.getImageData(
			0,
			0,
			backgroundWidth,
			backgroundHeight,
		).data;
		scheduleEdgePaletteUpdate();
	})
	.catch((error) => {
		console.error("Could not load the page background for edge colors.", error);
	});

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
