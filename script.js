const supabaseClient = window.typerushSupabase;

const startTyping = document.querySelector(".hero .start-btn");
const loginCard = document.querySelector(".login-card");
const loginForm = document.getElementById("loginForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const androidMessage = document.getElementById("androidMessage");
const loginMessage = document.getElementById("loginMessage");
const postLoginView = document.getElementById("postLoginView");
const welcomeSpeech = document.getElementById("welcomeSpeech");
const welcomeHeading = document.getElementById("welcomeHeading");
const editProfileBtn = document.getElementById("editProfileBtn");
const loginElements = document.querySelectorAll(
  ".login-card > .android-guide, .login-card > h2, .login-card > p, .login-card > .signup"
);

function showMessage(message, isError = true) {
  if (!loginMessage) return;
  loginMessage.textContent = message;
  loginMessage.style.color = isError ? "#d94848" : "#16834a";
}

function showPostLoginState(user) {
  const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "Racer";
  if (loginForm) loginForm.style.display = "none";
  if (welcomeSpeech) welcomeSpeech.textContent = `Awesome to meet you, ${name}! Let's race.`;
  if (welcomeHeading) welcomeHeading.textContent = `Welcome, ${name}!`;
  if (postLoginView) postLoginView.style.display = "flex";
  loginElements.forEach(element => element.style.display = "none");
}

if (startTyping && loginCard) {
  startTyping.addEventListener("click", () => {
    loginCard.style.display = "block";
    loginCard.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

if (nameInput && androidMessage) {
  nameInput.addEventListener("input", () => {
    androidMessage.textContent = nameInput.value.trim()
      ? `Nice to meet you, ${nameInput.value.trim()}!`
      : "Hello! What's your name?";
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    showMessage("Creating your account…", false);

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!name || !email || !password) return showMessage("Please fill in all fields.");
    if (password.length < 8) return showMessage("Use a password with at least 8 characters.");

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } }
    });

    if (error) return showMessage(error.message);

    if (data.session && data.user) {
      showPostLoginState(data.user);
      showMessage("Account created successfully. Welcome to TypeRush!", false);
    } else {
      showMessage("Account created. Check your email to confirm your address, then sign in.", false);
    }
  });
}

if (editProfileBtn) {
  editProfileBtn.addEventListener("click", async () => {
    if (postLoginView) postLoginView.style.display = "none";
    loginElements.forEach(element => element.style.display = "");
    if (loginForm) loginForm.style.display = "block";
    if (loginMessage) loginMessage.textContent = "";
    if (nameInput) nameInput.focus();
  });
}

(async () => {
  const { data: { session }, error } = await supabaseClient.auth.getSession();
  if (error) return showMessage(error.message);
  if (session?.user) {
    if (loginCard) loginCard.style.display = "block";
    showPostLoginState(session.user);
  }
})();
