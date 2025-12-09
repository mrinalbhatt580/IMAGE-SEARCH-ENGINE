const accesskey = "kfTr2teFTTYhuZLBV1uplA4W7L7jF-YcbT8q6QdYN7o";

const searchForm = document.getElementById("search-form");
const searchBox = document.getElementById("search-box");
const searchResult = document.getElementById("search-result");
const voiceBtn = document.getElementById("voice-btn");
const themeToggle = document.getElementById("theme-toggle");
const loader = document.getElementById("loader"); // ✅ NEW

let keyword = "";
let page = 1;
let loading = false;

// ==========================
// FETCH IMAGES (INFINITE SCROLL + LOADER)
// ==========================
async function searchImages() {
    if (loading) return;
    loading = true;
    loader.style.display = "block"; // ✅ SHOW LOADER

    keyword = searchBox.value.trim();
    if (keyword === "") {
        loading = false;
        loader.style.display = "none"; // ✅ HIDE LOADER
        return;
    }

    const url = `https://api.unsplash.com/search/photos?page=${page}&query=${keyword}&client_id=${accesskey}&per_page=20`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (page === 1) searchResult.innerHTML = "";

        data.results.forEach(result => {
            const container = document.createElement("div");
            container.classList.add("image-container");

            // IMAGE
            const img = document.createElement("img");
            img.src = result.urls.small;

            // OPEN MODAL ON CLICK
            img.addEventListener("click", () => openModal(result));

            // DOWNLOAD BUTTON
            const downloadBtn = document.createElement("button");
            downloadBtn.classList.add("download-btn");
            downloadBtn.textContent = "⬇";

            downloadBtn.addEventListener("click", async (e) => {
                e.stopPropagation();
                downloadImage(result.urls.full, result.id);
            });

            container.appendChild(img);
            container.appendChild(downloadBtn);
            searchResult.appendChild(container);
        });

    } catch (error) {
        console.error("Error fetching images:", error);
    }

    loading = false;
    loader.style.display = "none"; // ✅ HIDE LOADER
}

// ==========================
// SEARCH FORM SUBMIT
// ==========================
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    page = 1;
    searchImages();
});

// ==========================
// INFINITE SCROLL
// ==========================
window.addEventListener("scroll", () => {
    const scrolledToBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;

    if (scrolledToBottom && !loading) {
        page++;
        searchImages();
    }
});

// ==========================
// VOICE SEARCH
// ==========================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.continuous = false;
recognition.lang = "en-US";
recognition.interimResults = false;

voiceBtn.addEventListener("click", () => {
    recognition.start();
    voiceBtn.classList.add("listening");
    voiceBtn.textContent = "🎙️";
});

recognition.onresult = (event) => {
    const speechText = event.results[0][0].transcript;
    searchBox.value = speechText;

    page = 1;
    searchImages();
};

recognition.onerror = (event) => {
    alert("Voice error: " + event.error);
};

recognition.onend = () => {
    voiceBtn.classList.remove("listening");
    voiceBtn.textContent = "🎤";
};

// ==========================
// THEME TOGGLE
// ==========================
const themeLabel = document.getElementById("theme-label");

themeToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark");
    themeLabel.textContent = document.body.classList.contains("dark")
        ? "Dark Mode"
        : "Light Mode";
});
// ==========================
// SEARCH HISTORY DROPDOWN
// ==========================

const historyToggle = document.getElementById("history-toggle");
const historyList = document.getElementById("search-history");

function loadHistory() {
    const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
    renderHistory(history);
}

function saveToHistory(term) {
    if (!term.trim()) return;

    let history = JSON.parse(localStorage.getItem("searchHistory")) || [];

    history = history.filter(item => item.toLowerCase() !== term.toLowerCase());
    history.unshift(term);
    if (history.length > 10) history.pop();

    localStorage.setItem("searchHistory", JSON.stringify(history));
}

function renderHistory(history) {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.style.display = "none";
        return;
    }

    history.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        li.addEventListener("click", () => {
            searchBox.value = item;
            page = 1;
            searchImages();
            historyList.style.display = "none";
        });
        historyList.appendChild(li);
    });

    const clearBtn = document.createElement("li");
    clearBtn.textContent = "Clear History";
    clearBtn.classList.add("clear-history");
    clearBtn.addEventListener("click", () => {
        localStorage.removeItem("searchHistory");
        historyList.style.display = "none";
    });

    historyList.appendChild(clearBtn);
}

historyToggle.addEventListener("click", () => {
    if (historyList.style.display === "block") {
        historyList.style.display = "none";
    } else {
        loadHistory();
        historyList.style.display = "block";
    }
});

document.addEventListener("click", (e) => {
    if (!historyList.contains(e.target) && e.target !== historyToggle) {
        historyList.style.display = "none";
    }
});

searchForm.addEventListener("submit", () => {
    saveToHistory(searchBox.value);
});

// ==========================
// IMAGE MODAL FEATURE
// ==========================
const modal = document.getElementById("image-modal");
const modalImg = document.getElementById("modal-img");
const modalUser = document.getElementById("modal-user");
const modalDownload = document.getElementById("modal-download");
const modalClose = document.getElementById("modal-close");

function openModal(result) {
    modalImg.src = result.urls.regular;
    modalUser.textContent = `By: ${result.user.name}`;

    modalDownload.onclick = () =>
        downloadImage(result.urls.full, result.id);

    modal.style.display = "flex";
}

modalClose.addEventListener("click", () => {
    modal.style.display = "none";
});

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// ==========================
// UNIVERSAL DOWNLOAD FUNCTION
// ==========================
async function downloadImage(url, filename) {
    const response = await fetch(url);
    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `${filename}.jpg`;
    a.click();

    URL.revokeObjectURL(downloadUrl);
}
