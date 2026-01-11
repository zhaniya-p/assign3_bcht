export function showStatus(msg, isError = false) {
    const statusEl = document.getElementById("status");
    statusEl.innerText = msg;
    statusEl.style.color = isError ? "red" : "green";
}
