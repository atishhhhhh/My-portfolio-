
document.addEventListener("DOMContentLoaded", async () => {

    const intro = document.getElementById("intro");
    const skipButton = document.getElementById("skip-intro");
    const progressBar = document.getElementById("progress-bar");

    const DASHBOARD = "dashboard.html";
    const LOGIN = "login.html";

    const INTRO_DURATION = 9000;

    let finished = false;
    let animationFrame;

    function goToDashboard() {
        if (finished) return;

        finished = true;

        cancelAnimationFrame(animationFrame);

        window.location.replace(DASHBOARD);
    }

    // Check Supabase configuration

    if (typeof supabaseClient === "undefined") {
        window.location.replace(LOGIN);
        return;
    }

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error || !data.session) {
            window.location.replace(LOGIN);
            return;
        }

        // Intro should only play after a fresh login

        const pending =
            sessionStorage.getItem("tapfolio_intro_pending");

        if (pending !== "yes") {
            window.location.replace(DASHBOARD);
            return;
        }

        // Consume the one-time intro permission

        sessionStorage.removeItem("tapfolio_intro_pending");

        // Start cinematic animation

        intro.classList.add("started");

        // Progress indicator

        const startTime = performance.now();

        function updateProgress(now) {

            if (finished) return;

            const elapsed = now - startTime;

            const percentage = Math.min(
                (elapsed / INTRO_DURATION) * 100,
                100
            );

            progressBar.style.width = percentage + "%";

            if (elapsed < INTRO_DURATION) {
                animationFrame =
                    requestAnimationFrame(updateProgress);
            } else {
                goToDashboard();
            }
        }

        animationFrame =
            requestAnimationFrame(updateProgress);

        // Skip intro

        skipButton.addEventListener("click", () => {
            goToDashboard();
        });

    } catch (error) {

        console.error("TAPFOLIO intro error:", error);

        window.location.replace(LOGIN);

    }

});
