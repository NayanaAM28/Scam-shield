// content.js
document.addEventListener('click', async function (event) {
    const anchor = event.target.closest('a');
    if (!anchor || !anchor.href) return;

    const targetUrl = anchor.href;

    // Ignore blank or internal configurations
    if (targetUrl.startsWith('javascript:') || targetUrl.startsWith('chrome-extension:')) return;

    // Stop the user navigation momentarily to run the automated shield validation
    event.preventDefault();
    event.stopPropagation();

    try {
        const response = await fetch('http://127.0.0.1:3000/api/verify-link', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rawUrl: targetUrl })
        });

        const data = await response.json();

        if (data.status === 'malicious') {
            // High-visibility block for non-tech-savvy users
            alert(`🚨 SCAM SHIELD BLOCKED A THREAT!\n\nThis link is unsafe:\n${targetUrl}\n\nThreat Type: ${data.scamType}\nRisk Score: ${data.riskScore}%`);
        } else {
            // Proceed to the safe website destination
            window.location.href = targetUrl;
        }
    } catch (error) {
        // Fallback safety feature: if server is offline, don't trap the user completely, but give a warning
        console.error("Scam Shield backend communication failed.", error);
        window.location.href = targetUrl;
    }
}, true); // Event capturing mode takes priority over other scripts