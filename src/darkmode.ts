
export function configureDarkMode() {
    document.querySelector("#toggle-dark-mode")!!.addEventListener("click", async () => {
        const root = document.querySelector("html")!!;

        let currentScheme = root.style.colorScheme;
        if (!currentScheme) {
            currentScheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }

        const newScheme = ("dark" == currentScheme) ? "light" : "dark";
        root.style.colorScheme = newScheme;
    });
}
