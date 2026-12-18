
const supabaseClient = window.typerushSupabase;

const startTyping = document.querySelector(".hero .start-btn");
const loginCard = document.querySelector(".login-card");
const loginForm = document.getElementById("loginForm");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const emailStep = document.getElementById("emailStep");
const passwordStep = document.getElementById("passwordStep");

const continueBtn = document.getElementById("continueBtn");
const backBtn = document.getElementById("backBtn");

const androidMessage = document.getElementById("androidMessage");
const loginMessage = document.getElementById("loginMessage");

function showMessage(message, isError = true) {
    loginMessage.textContent = message;
    loginMessage.style.color = isError ? "#d94848" : "#16834a";
}

// Open the login card
startTyping.addEventListener("click", () => {
    loginCard.style.display = "block";
    loginCard.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

// Step 1: Check email
continueBtn.addEventListener("click", () => {
    const email = emailInput.value.trim();

    if (!email || !emailInput.checkValidity()) {
        showMessage("Please enter a valid email address.");
        emailInput.focus();
        return;
    }

    emailStep.style.display = "none";
    passwordStep.style.display = "block";

    androidMessage.textContent =
        "Great! Now enter your password, Racer.";

    loginMessage.textContent = "";
    passwordInput.focus();
});

// Go back to email
backBtn.addEventListener("click", () => {
    passwordStep.style.display = "none";
    emailStep.style.display = "block";

    androidMessage.textContent =
        "Let's check your email address again.";

    loginMessage.textContent = "";
    passwordInput.value = "";
    emailInput.focus();
});

// Step 2: Sign in
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!password) {
        showMessage("Please enter your password.");
        passwordInput.focus();
        return;
    }

    const signInButton = passwordStep.querySelector(
        'button[type="submit"]'
    );

    signInButton.disabled = true;
    signInButton.textContent = "Signing In...";

    showMessage("Checking your account...", false);

    try {
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            showMessage(error.message);
            androidMessage.textContent =
                "Hmm, that didn't work. Please check your details and try again.";
            return;
        }

        if (data.session) {
            const name =
                data.user.user_metadata?.full_name ||
                email.split("@")[0];

            androidMessage.textContent =
                `Welcome back, ${name}! You're ready to race!`;

            showMessage("Login successful! Opening TypeRush...", false);

            window.location.replace("typing.html");
        }

    } catch (error) {
        showMessage("Something went wrong. Please try again.");
    } finally {
        signInButton.disabled = false;
        signInButton.textContent = "Sign In";
    }
});

// Check for an existing session
(async () => {
    if (!supabaseClient) {
        showMessage("Authentication is not configured.");
        return;
    }

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        showMessage(error.message);
        return;
    }

    if (data.session) {
        window.location.replace("typing.html");
    }
})();
