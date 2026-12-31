(() => {
  const PROJECT_ID = "6b35a29900214c6c13eb";
  const ENDPOINT = "https://fra.cloud.appwrite.io/v1";
  const title = document.getElementById("onboarding-title");
  const message = document.getElementById("onboarding-message");
  const signout = document.getElementById("signout-link");

  async function verifySession() {
    try {
      if (!window.Appwrite) throw new Error("Appwrite SDK did not load.");
      const { Client, Account } = window.Appwrite;
      const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);
      const account = new Account(client);
      const user = await account.get();
      title.textContent = "Welcome to TRIST" + (user.name ? ", " + user.name : "");
      message.textContent = "Your Google account is connected. The next step is to choose whether you'll use TRIST to hire services, offer services, or both. We're preparing the secure onboarding flow now.";
    } catch (error) {
      title.textContent = "Please sign in first";
      message.textContent = "We couldn't find an active TRIST session. Return to the sign-in page to continue.";
      signout.hidden = false;
    }
  }

  verifySession();
})();