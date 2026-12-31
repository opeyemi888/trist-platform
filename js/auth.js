(() => {
  const PROJECT_ID = "6b35a29900214c6c13eb";
  const ENDPOINT = "https://fra.cloud.appwrite.io/v1";

  const button = document.getElementById("google-sign-in");
  const status = document.getElementById("auth-status");
  const year = document.getElementById("year");

  if (year) year.textContent = new Date().getFullYear();
  if (!button || !status) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get("auth_error")) {
    status.textContent = "Google sign-in could not be completed. Please try again.";
  }

  button.addEventListener("click", () => {
    if (!window.Appwrite) {
      status.textContent = "The secure sign-in service is still loading. Please try again in a moment.";
      return;
    }

    try {
      const { Client, Account, OAuthProvider } = window.Appwrite;
      const client = new Client()
        .setEndpoint(ENDPOINT)
        .setProject(PROJECT_ID);
      const account = new Account(client);

      button.disabled = true;
      button.querySelector("span:not(.button-arrow)").textContent = "Connecting to Google…";
      status.textContent = "";

      const successUrl = new URL("./auth/callback.html", window.location.href).href;
      const failureUrl = new URL("./?auth_error=google", window.location.href).href;

      account.createOAuth2Session({
        provider: OAuthProvider.Google,
        success: successUrl,
        failure: failureUrl
      });
    } catch (error) {
      button.disabled = false;
      button.querySelector("span:not(.button-arrow)").textContent = "Continue with Google";
      status.textContent = "We couldn't start Google sign-in. Please refresh and try again.";
      console.error("TRIST Google sign-in error:", error);
    }
  });
})();