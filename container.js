// This script runs in the "Container" (the parent page)
chrome.storage.local.get("previewCode", (data) => {
    const code = data.previewCode
    const iframe = document.getElementById("sandboxFrame")

    if (code) {
        // --- NEW LOGIC: EXTRACT TITLE ---
        try {
            // Use DOMParser to safely parse the HTML string without executing it
            const parser = new DOMParser()
            const doc = parser.parseFromString(code, "text/html")
            const extractedTitle = doc.title

            // Set the Browser Tab Title
            if (extractedTitle && extractedTitle.trim() !== "") {
                document.title = extractedTitle
            } else {
                document.title = "Gemini Preview" // Fallback if no <title> tag
            }
        } catch (e) {
            console.error("Error parsing title:", e)
        }
        // --------------------------------

        // Wait for iframe to load slightly before sending data
        iframe.onload = () => {
            // Send the code to the sandboxed iframe safely
            iframe.contentWindow.postMessage(
                { type: "render", content: code },
                "*"
            )
        }
    }
})
