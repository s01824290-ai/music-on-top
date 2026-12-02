
const songs = [
    {
        title: "Midnight Dreams",
        artist: "Dreamy Waves",
        category: "Chill",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Electric Nights",
        artist: "Neon Pulse",
        category: "Electronic",
        cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Ocean Eyes",
        artist: "Blue Horizon",
        category: "Chill",
        cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        title: "Golden Hour",
        artist: "Sunset Club",
        category: "Pop",
        cover: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
        title: "Deep Focus",
        artist: "Silent Mind",
        category: "Focus",
        cover: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    },
    {
        title: "Cosmic Energy",
        artist: "Star Chasers",
        category: "Electronic",
        cover: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
    }
];

// Elements
const audio = document.getElementById("audio");
const songGrid = document.getElementById("songGrid");
const playBtn = document.getElementById("playBtn");
const searchInput = document.getElementById("searchInput");
const progressBar = document.getElementById("progressBar");

let currentIndex = 0;
let currentCategory = "All";
let currentView = "all";
let favorites = [];
let isPlaying = false;
let shuffle = false;
let repeat = false;

// Render songs
function renderSongs() {
    const search = searchInput.value.toLowerCase();

    let filteredSongs = songs.map((song, index) => ({
        ...song,
        index
    }));

    if (currentCategory !== "All") {
        filteredSongs = filteredSongs.filter(
            song => song.category === currentCategory
        );
    }

    if (currentView === "favorites") {
        filteredSongs = filteredSongs.filter(
            song => favorites.includes(song.index)
        );
    }

    filteredSongs = filteredSongs.filter(song =>
        song.title.toLowerCase().includes(search) ||
        song.artist.toLowerCase().includes(search)
    );

    document.getElementById("songCount").textContent =
        `${filteredSongs.length} TRACKS`;

    document.getElementById("listTitle").textContent =
        currentView === "favorites" ? "Your Favorites" : "Trending Tracks";

    songGrid.innerHTML = "";

    if (filteredSongs.length === 0) {
        songGrid.innerHTML =
            `<p class="empty-message">No songs found. Try another search!</p>`;
        return;
    }

    filteredSongs.forEach(song => {
        const isFavorite = favorites.includes(song.index);

        const card = document.createElement("div");
        card.className = "song-card";

        card.innerHTML = `
            <div class="cover-wrap">
                <img src="${song.cover}" alt="${song.title}" loading="lazy">
                <button class="card-play" data-play="${song.index}">
                    <i class="fa-solid fa-play"></i>
                </button>
            </div>

            <div class="card-details">
                <h3>${song.title}</h3>

                <div class="card-bottom">
                    <p>${song.artist}</p>

                    <div class="card-actions">
                        <button class="${isFavorite ? "liked" : ""}"
                            data-favorite="${song.index}"
                            aria-label="Toggle favorite">
                            <i class="${isFavorite ? "fa-solid" : "fa-regular"} fa-heart"></i>
                        </button>
                        <span style="color:#9692a6;font-size:10px">
                            ${song.category}
                        </span>
                    </div>
                </div>
            </div>
        `;

        songGrid.appendChild(card);
    });
}

// Load a song
function loadSong(index) {
    currentIndex = index;

    const song = songs[currentIndex];

    audio.src = song.audio;

    document.getElementById("currentCover").src = song.cover;
    document.getElementById("currentTitle").textContent = song.title;
    document.getElementById("currentArtist").textContent = song.artist;

    updateFavoriteButton();
    renderSongs();
}

// Play song
function playSong() {
    audio.play().then(() => {
        isPlaying = true;
        updatePlayButton();
    }).catch(error => {
        console.log("Audio could not play:", error);
        isPlaying = false;
        updatePlayButton();
    });
}

// Pause song
function pauseSong() {
    audio.pause();
    isPlaying = false;
    updatePlayButton();
}

// Play/Pause button
function updatePlayButton() {
    playBtn.innerHTML = isPlaying
        ? '<i class="fa-solid fa-pause"></i>'
        : '<i class="fa-solid fa-play"></i>';
}

// Next song
function nextSong() {
    if (shuffle && songs.length > 1) {
        let nextIndex;

        do {
            nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === currentIndex);

        currentIndex = nextIndex;
    } else {
        currentIndex = (currentIndex + 1) % songs.length;
    }

    loadSong(currentIndex);
    playSong();
}

// Previous song
function previousSong() {
    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    currentIndex =
        (currentIndex - 1 + songs.length) % songs.length;

    loadSong(currentIndex);
    playSong();
}

// Update favorite
function toggleFavorite(index) {
    if (favorites.includes(index)) {
        favorites = favorites.filter(id => id !== index);
    } else {
        favorites.push(index);
    }

    renderSongs();
    updateFavoriteButton();
}

function updateFavoriteButton() {
    const button = document.getElementById("currentFavorite");
    const liked = favorites.includes(currentIndex);

    button.classList.toggle("liked", liked);

    button.innerHTML = liked
        ? '<i class="fa-solid fa-heart"></i>'
        : '<i class="fa-regular fa-heart"></i>';
}

// Format time
function formatTime(time) {
    if (!Number.isFinite(time)) return "0:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

// Update progress bar
audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        const progress =
            (audio.currentTime / audio.duration) * 100;

        progressBar.value = progress;

        document.getElementById("currentTime").textContent =
            formatTime(audio.currentTime);

        document.getElementById("duration").textContent =
            formatTime(audio.duration);
    }
});

// Seek through song
progressBar.addEventListener("input", () => {
    if (audio.duration) {
        audio.currentTime =
            (progressBar.value / 100) * audio.duration;
    }
});

// Volume
document.getElementById("volumeBar").addEventListener("input", e => {
    audio.volume = Number(e.target.value);
});

// Play/Pause
playBtn.addEventListener("click", () => {
    if (isPlaying) {
        pauseSong();
    } else {
        if (!audio.src) {
            loadSong(currentIndex);
        }
        playSong();
    }
});

// Previous / Next
document.getElementById("nextBtn").addEventListener("click", nextSong);
document.getElementById("prevBtn").addEventListener("click", previousSong);

// Shuffle
document.getElementById("shuffleBtn").addEventListener("click", function() {
    shuffle = !shuffle;
    this.classList.toggle("selected", shuffle);
});

// Repeat
document.getElementById("repeatBtn").addEventListener("click", function() {
    repeat = !repeat;
    audio.loop = repeat;
    this.classList.toggle("selected", repeat);
});

// Auto play next song
audio.addEventListener("ended", () => {
    if (!repeat) {
        nextSong();
    }
});

// Song card clicks
songGrid.addEventListener("click", e => {
    const playButton = e.target.closest("[data-play]");
    const favoriteButton = e.target.closest("[data-favorite]");

    if (playButton) {
        const index = Number(playButton.dataset.play);
        loadSong(index);
        playSong();
    }

    if (favoriteButton) {
        const index = Number(favoriteButton.dataset.favorite);
        toggleFavorite(index);
    }
});

// Search
searchInput.addEventListener("input", renderSongs);

// Category filtering
document.querySelectorAll(".category").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".category.active")
            ?.classList.remove("active");

        button.classList.add("active");
        currentCategory = button.dataset.category;

        renderSongs();
    });
});

// Sidebar navigation
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();

        document.querySelector(".nav-link.active")
            ?.classList.remove("active");

        link.classList.add("active");

        currentView = link.dataset.view;
        currentCategory = "All";

        document.querySelectorAll(".category").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.category === "All"
            );
        });

        renderSongs();

        document.getElementById("musicSection")
            .scrollIntoView({ behavior: "smooth" });
    });
});

// Current song favorite
document.getElementById("currentFavorite")
    .addEventListener("click", () => {
        toggleFavorite(currentIndex);
    });

// Explore button
document.getElementById("exploreBtn").addEventListener("click", () => {
    document.getElementById("musicSection")
        .scrollIntoView({ behavior: "smooth" });
});

// Initial setup
audio.volume = 0.7;
renderSongs();

const songs = [
    {
        title: "Midnight Dreams",
        artist: "Dreamy Waves",
        category: "Chill",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Electric Nights",
        artist: "Neon Pulse",
        category: "Electronic",
        cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Ocean Eyes",
        artist: "Blue Horizon",
        category: "Chill",
        cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        title: "Golden Hour",
        artist: "Sunset Club",
        category: "Pop",
        cover: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
        title: "Deep Focus",
        artist: "Silent Mind",
        category: "Focus",
        cover: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    },
    {
        title: "Cosmic Energy",
        artist: "Star Chasers",
        category: "Electronic",
        cover: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
    },
    {
        title: "Summer Paradise",
        artist: "Ocean Beats",
        category: "Pop",
        cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3"
    },
    {
        title: "Lost in Space",
        artist: "Galaxy Sound",
        category: "Electronic",
        cover: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
    },
    {
        title: "Peaceful Mind",
        artist: "Calm Studio",
        category: "Focus",
        cover: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3"
    },
    {
        title: "Night Vibes",
        artist: "Urban Music",
        category: "Chill",
        cover: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=500",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3"
    }
];
