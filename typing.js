// ==========================================
// TYPERUSH - MAIN DASHBOARD JAVASCRIPT
// ==========================================

// PRACTICE PASSAGES

const passages = [
    "Success comes through consistent effort, patience and determination. Every small step brings you closer to your goals.",
    "Technology continues to transform the world by creating new opportunities for learning, communication and innovation.",
    "Great leaders understand that responsibility, discipline and teamwork are essential ingredients for meaningful progress.",
    "Education gives people the knowledge and skills they need to solve problems and create positive change in society.",
    "The future belongs to people who are willing to learn, adapt, work hard and turn their ideas into reality."
];

// ==========================================
// CHECK USER SESSION
// ==========================================

const supabaseClient = window.typerushSupabase;

(async function initialiseAuthenticatedDashboard() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();

    if (error || !session?.user) {
        window.location.replace("login.html");
        return;
    }

    const currentUser = session.user;
    const racerName = currentUser.user_metadata?.full_name || currentUser.email?.split("@")[0] || "Racer";
    const racerEmail = currentUser.email || "";


// ==========================================
// HTML ELEMENTS
// ==========================================

// Navigation
const navigationButtons = document.querySelectorAll(".tr-nav-item[data-section]");

const sections = {
    practice: document.getElementById("section-practice"),
    competition: document.getElementById("section-competition"),
    leaderboard: document.getElementById("section-leaderboard"),
    profile: document.getElementById("section-profile")
};

const performancePanel = document.getElementById("performancePanel");

// User information
const racerTag = document.getElementById("racerTag");
const racerSubtext = document.getElementById("racerSubtext");
const racerGreeting = document.getElementById("racerGreeting");

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

// Practice elements
const passageElement = document.getElementById("passage");
const typingInput = document.getElementById("typingInput");

const wpmElement = document.getElementById("wpm");
const accuracyElement = document.getElementById("accuracy");
const timerElement = document.getElementById("timer");
const charactersElement = document.getElementById("characters");

const startButton = document.getElementById("startTest");
const restartButton = document.getElementById("restartTest");
const tryAgainButton = document.getElementById("tryAgain");
const viewResultsButton = document.getElementById("viewResults");

const logoutButton = document.getElementById("logoutBtn");

const statusElement = document.getElementById("testStatus");
const resultElement = document.getElementById("result");

const finalWpm = document.getElementById("finalWpm");
const finalAccuracy = document.getElementById("finalAccuracy");
const finalCharacters = document.getElementById("finalCharacters");

// Profile statistics (supports either best-stat IDs or live-stat IDs)
const profileBestWpm = document.getElementById("profileBestWpm") || document.getElementById("profileWpm");
const profileBestAccuracy = document.getElementById("profileBestAccuracy") || document.getElementById("profileAccuracy");
const profileTests = document.getElementById("profileTests") || document.getElementById("profileChars");

// ==========================================
// PERSONALISE DASHBOARD
// ==========================================

if (racerTag) {
    racerTag.textContent = `WELCOME, ${racerName.toUpperCase()}`;
}

if (racerSubtext) {
    racerSubtext.textContent = `${racerName}, welcome to your TypeRush dashboard.`;
}

if (racerGreeting) {
    racerGreeting.textContent = `Keep going, ${racerName}!`;
}

if (profileName) {
    profileName.textContent = racerName;
}

if (profileEmail) {
    profileEmail.textContent = racerEmail || "TypeRush Member";
}

// ==========================================
// SECTION NAVIGATION
// ==========================================

function showSection(sectionName) {
    if (!sections[sectionName]) return;

    Object.values(sections).forEach((section) => {
        if (section) section.classList.remove("active");
    });

    navigationButtons.forEach((button) => {
        button.classList.remove("active");
    });

    sections[sectionName].classList.add("active");

    const activeBtn = document.querySelector(`.tr-nav-item[data-section="${sectionName}"]`);
    if (activeBtn) {
        activeBtn.classList.add("active");
    }

    if (performancePanel) {
        performancePanel.hidden = sectionName !== "practice";
    }

    if (sectionName === "profile") {
        updateProfile();
    }
}

navigationButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const sectionName = button.dataset.section;
        showSection(sectionName);
    });
});

// ==========================================
// PRACTICE SETTINGS
// ==========================================

const TEST_DURATION = 60;

let timeLeft = TEST_DURATION;
let timer = null;
let testStarted = false;
let testFinished = false;
let currentPassage = "";
let correctCharacters = 0;
let totalTypedCharacters = 0;
let startTime = null;
let elapsedSeconds = 0;

// ==========================================
// SELECT RANDOM PASSAGE
// ==========================================

function selectPassage() {
    if (!passageElement) return;

    const randomIndex = Math.floor(Math.random() * passages.length);
    currentPassage = passages[randomIndex];

    passageElement.innerHTML = "";

    currentPassage.split("").forEach((character, index) => {
        const span = document.createElement("span");
        span.textContent = character;
        span.dataset.index = index;
        if (index === 0) {
            span.classList.add("current");
        }
        passageElement.appendChild(span);
    });
}

// ==========================================
// CALCULATE PERFORMANCE
// ==========================================

function calculatePerformance() {
    const minutes = Math.max(elapsedSeconds, 1) / 60;
    const netWpm = Math.round((correctCharacters / 5) / minutes);
    const accuracy = totalTypedCharacters > 0
        ? Math.round((correctCharacters / totalTypedCharacters) * 100)
        : 100;

    return {
        netWpm,
        accuracy
    };
}

// ==========================================
// UPDATE LIVE STATISTICS
// ==========================================

function updateStatistics() {
    const performance = calculatePerformance();

    if (wpmElement) wpmElement.textContent = performance.netWpm;
    if (accuracyElement) accuracyElement.textContent = `${performance.accuracy}%`;
    if (charactersElement) charactersElement.textContent = totalTypedCharacters;
}

// ==========================================
// SAVE PRACTICE RECORD
// ==========================================

function savePracticeRecord(performance) {
    const storageKey = "typerushStats";
    const savedStats = JSON.parse(localStorage.getItem(storageKey) || "{}");

    const stats = {
        bestWpm: Math.max(savedStats.bestWpm || 0, performance.netWpm),
        bestAccuracy: Math.max(savedStats.bestAccuracy || 0, performance.accuracy),
        testsCompleted: (savedStats.testsCompleted || 0) + 1
    };

    localStorage.setItem(storageKey, JSON.stringify(stats));
    updateProfile();
}

// ==========================================
// UPDATE PROFILE
// ==========================================

function updateProfile() {
    const stats = JSON.parse(localStorage.getItem("typerushStats") || "{}");

    if (profileBestWpm) profileBestWpm.textContent = stats.bestWpm || 0;
    if (profileBestAccuracy) profileBestAccuracy.textContent = `${stats.bestAccuracy || 0}%`;
    if (profileTests) profileTests.textContent = stats.testsCompleted || 0;
}

// ==========================================
// RESET PRACTICE
// ==========================================

function resetTest() {
    clearInterval(timer);

    timeLeft = TEST_DURATION;
    timer = null;
    testStarted = false;
    testFinished = false;
    correctCharacters = 0;
    totalTypedCharacters = 0;
    startTime = null;
    elapsedSeconds = 0;

    if (typingInput) {
        typingInput.value = "";
        typingInput.disabled = true;
    }

    if (wpmElement) wpmElement.textContent = "0";
    if (accuracyElement) accuracyElement.textContent = "100%";
    if (timerElement) timerElement.textContent = TEST_DURATION;
    if (charactersElement) charactersElement.textContent = "0";
    if (resultElement) resultElement.hidden = true;
    if (statusElement) statusElement.textContent = "Press Start Test when you're ready.";

    if (startButton) {
        startButton.disabled = false;
        startButton.textContent = "Start Test";
    }

    selectPassage();
}

// ==========================================
// START PRACTICE
// ==========================================

function startTest() {
    if (testStarted || testFinished) return;

    testStarted = true;
    startTime = performance.now();

    if (typingInput) {
        typingInput.disabled = false;
        typingInput.focus();
    }

    if (statusElement) {
        statusElement.textContent = "Test started! Type accurately and quickly.";
    }

    if (startButton) {
        startButton.disabled = true;
    }

    timer = setInterval(() => {
        elapsedSeconds = (performance.now() - startTime) / 1000;
        timeLeft = Math.max(0, Math.ceil(TEST_DURATION - elapsedSeconds));

        if (timerElement) timerElement.textContent = timeLeft;

        updateStatistics();

        if (elapsedSeconds >= TEST_DURATION) {
            finishTest();
        }
    }, 100);
}

// ==========================================
// HANDLE TYPING
// ==========================================

function handleTyping() {
    if (!testStarted || testFinished || !typingInput || !passageElement) return;

    const typedText = typingInput.value.slice(0, currentPassage.length);
    typingInput.value = typedText;

    totalTypedCharacters = typedText.length;
    correctCharacters = 0;

    const passageCharacters = passageElement.querySelectorAll("span");

    passageCharacters.forEach((span, index) => {
        const typedCharacter = typedText[index];
        span.classList.remove("correct", "incorrect", "current");

        if (typedCharacter == null) {
            if (index === typedText.length) {
                span.classList.add("current");
            }
        } else if (typedCharacter === currentPassage[index]) {
            span.classList.add("correct");
            correctCharacters++;
        } else {
            span.classList.add("incorrect");
        }
    });

    updateStatistics();

    if (typedText.length === currentPassage.length) {
        finishTest();
    }
}

// ==========================================
// FINISH PRACTICE
// ==========================================

function finishTest() {
    if (testFinished) return;

    if (testStarted && startTime !== null) {
        elapsedSeconds = Math.min(
            (performance.now() - startTime) / 1000,
            TEST_DURATION
        );
    }

    testFinished = true;
    testStarted = false;
    clearInterval(timer);

    timeLeft = Math.max(0, Math.ceil(TEST_DURATION - elapsedSeconds));
    if (timerElement) timerElement.textContent = timeLeft;

    if (typingInput) typingInput.disabled = true;

    if (startButton) {
        startButton.disabled = false;
        startButton.textContent = "Start New Test";
    }

    const performance = calculatePerformance();

    if (finalWpm) finalWpm.textContent = `${performance.netWpm} WPM`;
    if (finalAccuracy) finalAccuracy.textContent = `Accuracy: ${performance.accuracy}%`;
    if (finalCharacters) finalCharacters.textContent = `Characters Typed: ${totalTypedCharacters}`;

    updateStatistics();

    if (resultElement) resultElement.hidden = false;
    if (statusElement) statusElement.textContent = "Test completed! Well done.";

    savePracticeRecord(performance);
}

// ==========================================
// PRACTICE BUTTON EVENTS
// ==========================================

if (startButton) {
    startButton.addEventListener("click", () => {
        if (testFinished) {
            resetTest();
        }
        startTest();
    });
}

if (restartButton) {
    restartButton.addEventListener("click", resetTest);
}

if (tryAgainButton) {
    tryAgainButton.addEventListener("click", resetTest);
}

if (typingInput) {
    typingInput.addEventListener("input", handleTyping);
}

if (viewResultsButton) {
    viewResultsButton.addEventListener("click", () => {
        if (testFinished && resultElement) {
            resultElement.hidden = false;
            resultElement.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        } else if (statusElement) {
            statusElement.textContent = "Complete your test to view your final results.";
        }
    });
}

// ==========================================
// LOGOUT
// ==========================================

if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            logoutButton.disabled = false;
            alert(`Could not sign out: ${error.message}`);
            return;
        }
        window.location.replace("login.html");
    });
}

// ==========================================
// INITIALISE DASHBOARD
// ==========================================

showSection("practice");
updateProfile();
resetTest();
})(); // End authenticated dashboard initialisation
