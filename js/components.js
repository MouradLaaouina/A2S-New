document.addEventListener("DOMContentLoaded", function() {
    // Inject Navbar
    fetch("../components/navbar.html")
        .then(response => response.text())
        .then(data => {
            document.body.insertAdjacentHTML("afterbegin", data);
        });

    // Inject Footer
    fetch("../components/footer.html")
        .then(response => response.text())
        .then(data => {
            document.body.insertAdjacentHTML("beforeend", data);
        });
});
