const supabaseClient = window.typerushSupabase;
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginMessage.textContent = "Signing in…";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  if (data.session) window.location.replace("typing.html");
});

(async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) window.location.replace("typing.html");
})();
