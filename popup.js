// popup.js
document.getElementById('checkBtn').addEventListener('click', async () => {
    const inputUrl = document.getElementById('manualUrl').value.trim();
    const outputDiv = document.getElementById('output');

    if (!inputUrl) {
        alert("Please enter or paste a valid link first!");
        return;
    }

    outputDiv.style.display = "block";
    outputDiv.className = "";
    outputDiv.innerText = "Scanning Link... 🔍";

    try {
        const response = await fetch('http://127.0.0.1:3000/api/verify-link', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rawUrl: inputUrl })
        });

        const result = await response.json();

        if (result.status === 'safe') {
            outputDiv.className = "safe";
            outputDiv.innerHTML = `✅ Link Looks Safe!<br><span style="font-size:11px; font-weight:normal;">Confidence Verified via ${result.source}</span>`;
        } else {
            outputDiv.className = "danger";
            outputDiv.innerHTML = `🚨 DANGER: Threat Detected!<br><span style="font-size:12px;">Type: ${result.scamType}<br>Risk Rating: ${result.riskScore}%</span>`;
        }
    } catch (error) {
        outputDiv.className = "danger";
        outputDiv.innerText = "❌ Error: Could not connect to validation backend.";
    }
});