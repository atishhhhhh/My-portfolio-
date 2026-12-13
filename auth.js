
document.addEventListener("DOMContentLoaded",) () => 


  const supabaseClient = window.supabaseClient;

  const loginForm = document.getElementById("login-form");
  if (!loginForm)
    console.error("Login form not found.");
    async (event) =>{
        event.preventDefault();
    }
  
        const message =
        document,getElementById("message");
        const button= document.getElementById("login-button");
        message.textContent="Signing in........."
        button.disabled =true;

        try{
          const email = document.getElementById("email").value.trim();
          const password= document.getElementById("password").value;
          const{data,error}= await window.supabaseClient.auth.signInWithPassword( {
            email,
            password       
          })
             if (error){
              console.error("TAPFOLIO LOGIN ERROR"error);
              message.textContent=
              error.message + (error.code?"("+error.code +")" :"");
        return;
        }
        if (!data.session)
          message.textContent="Login succeeded,but no session was returned";
        return;
      }
      window.location.href="intro.html";
        w.location.href="intro.html";
    catch(error){
          console.error(error);
          message.textContent=error.message || "unexpected login error.";
        }finally{
          button.disabled= false;
        }
  
  {

        const message=
        document.getElement
    }
    return;
  {

  loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;

    const message = document.getElementById("message");
    const button = document.getElementById("login-button");

    function showError(text) {
      if (message) {
        message.textContent = text;
        message.className = "message error";
      }
      console.error("TAPFOLIO:", text);
    }

    if (!supabaseClient) {
      showError("Supabase client missing. Check config.js.");
      return;
    }

    if (!email || !password) {
      showError("Enter your email and password.");
      return;
    }

    if (button) button.disabled = true;

    try {

      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email: email,
          password: password
        });

      if (error) {
        showError(error.message);
        return;
      }

      if (!data.user) {
        showError("Login succeeded but no user was returned.");
        return;
      }

      if (message) {
        message.textContent = "Login successful!";
        message.className = "message success";
      }

      const completed =
        data.user.user_metadata?.setup_completed === true ||
        localStorage.getItem("tapfolio_setup_completed") === "true";

      window.location.href = completed
        ? "intro.html"
        : "setup.html";

    } catch (error) {

      showError(error.message || "Unexpected login error.");

    } finally {

      if (button) button.disabled = false;

    }

  });

};
