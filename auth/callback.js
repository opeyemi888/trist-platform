(() => {
  const PROJECT_ID = "6b35a29900214c6c13eb";
  const ENDPOINT = "https://fra.cloud.appwrite.io/v1";
  const title = document.getElementById("callback-title");
  const message = document.getElementById("callback-message");
  const retry = document.getElementById("retry-link");

  async function finishSignIn() {
    try {
      if (!window.Appwrite) throw new Error("Appwrite SDK did not load.");
      const { Client, Account } = window.Appwrite;
      const client = new Client()
        .setEndpoint(ENDPOINT)
        .setProject(PROJECT_ID);
      const account = new Account(client);
      const user = await account.get();

      title.textContent = "You're signed in";
      message.textContent = "Welcome to TRIST" + (user.name ? ", " + user.name : "") + ". Your account is connected. Next, we'll set up how you want to use TRIST.";
      window.setTimeout(() => {
        window.location.replace("../onboarding/");
      }, 1200);
    } catch (error) {
      console.error("TRIST OAuth callback error:", error);
      title.textContent = "We couldn't finish signing in";
      message.textContent = "Your Google sign-in returned, but TRIST couldn't confirm the Appwrite session. Please return to the sign-in page and try again.";
      retry.hidden = false;
    }
  }

  finishSignIn();
})();