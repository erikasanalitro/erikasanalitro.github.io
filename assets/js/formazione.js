document.querySelectorAll(".more-info").forEach(button => {
    button.addEventListener("click", () => {
        const detail = button.nextElementSibling;
        const isOpen = button.getAttribute("aria-expanded") === "true";

        button.setAttribute("aria-expanded", String(!isOpen));
        detail.hidden = isOpen;

        button.textContent = isOpen
            ? "Scopri di più +"
            : "Mostra meno −";
    });
});
