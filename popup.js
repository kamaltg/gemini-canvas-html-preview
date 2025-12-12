document.addEventListener("DOMContentLoaded", async () => {
    const status = document.getElementById("status")

    try {
        // 1. Read Clipboard
        const background = document.createElement("textarea")
        document.body.appendChild(background)
        background.select()
        document.execCommand("paste")
        const code = background.value
        document.body.removeChild(background)

        if (!code) {
            status.innerText = "Clipboard is empty!"
            return
        }

        // 2. Save to Storage (Async)
        // Storage handles large strings much better than URLs
        await chrome.storage.local.set({ previewCode: code })

        // 3. Tell Background to open the tab
        chrome.runtime.sendMessage({ action: "openPreview" })

        // 4. Close popup
        window.close()
    } catch (err) {
        console.error(err)
        status.innerText = "Error: " + err.message
    }
})
