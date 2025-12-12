// We target the actual clickable button, not the wrapper
const BUTTON_SELECTOR = 'button[data-test-id="copy-button"]'

// --- THE LOGIC ---
function handleCopyClick(e) {
    // Optional: Visual feedback (console only)
    console.log("Gemini Preview: 'Copy' clicked. Hijacking...")

    // 1. Wait 100ms for Gemini's native copy to finish
    setTimeout(async () => {
        try {
            // 2. Read the clipboard
            const code = await navigator.clipboard.readText()

            // Simple check: Is it HTML? (Avoid opening tabs for text/other stuff)
            // You can remove this check if you want to preview everything
            if (!code || !code.trim().toLowerCase().startsWith("<")) {
                console.log(
                    "Gemini Preview: Clipboard content is not HTML. Ignoring."
                )
                return
            }

            console.log("Gemini Preview: HTML detected. Opening tab...")

            // 3. Save to storage
            await chrome.storage.local.set({ previewCode: code })

            // 4. Signal background to open tab
            chrome.runtime.sendMessage({ action: "openPreview" })
        } catch (err) {
            console.error("Gemini Preview Error:", err)
        }
    }, 100)
}

// --- THE OBSERVER ---
const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        // We only care if nodes are added
        if (mutation.addedNodes.length > 0) {
            mutation.addedNodes.forEach((node) => {
                // Ensure it's an Element (not text/comment)
                if (node.nodeType === 1) {
                    // The button is likely DEEP inside the added node (the menu panel)
                    // So we search INSIDE the added node
                    const btn = node.querySelector
                        ? node.querySelector(BUTTON_SELECTOR)
                        : null

                    // Edge case: The added node IS the button itself
                    const isBtn = node.matches
                        ? node.matches(BUTTON_SELECTOR)
                        : false

                    const target = btn || (isBtn ? node : null)

                    if (target) {
                        // Prevent double-attaching if the observer fires multiple times
                        if (target.dataset.hasPreviewListener) return

                        console.log(
                            "Gemini Preview: Found Copy Button! Attaching listener."
                        )

                        target.dataset.hasPreviewListener = "true"
                        target.addEventListener("click", handleCopyClick)
                    }
                }
            })
        }
    }
})

// Start watching the body for DEEP changes (subtree: true)
// This catches when .cdk-overlay-container gets new children
observer.observe(document.body, {
    childList: true,
    subtree: true,
})

console.log("Gemini Preview: Observer active (waiting for Share menu)...")
