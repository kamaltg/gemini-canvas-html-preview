let previewTabId = null

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "openPreview") {
        const url = chrome.runtime.getURL("container.html")

        const createTab = () => {
            chrome.tabs.create({ url: url }, (tab) => {
                previewTabId = tab.id
            })
        }

        if (previewTabId) {
            // Check if tab still exists
            chrome.tabs.get(previewTabId, () => {
                if (chrome.runtime.lastError) {
                    // Tab was closed manually
                    createTab()
                } else {
                    // Tab exists, remove it then create new one
                    chrome.tabs.remove(previewTabId, () => {
                        createTab()
                    })
                }
            })
        } else {
            createTab()
        }
    }
})
