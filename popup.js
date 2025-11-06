// DOM elements
const tabTitle = document.getElementById('tab-title');
const tabUrl = document.getElementById('tab-url');
const tabDomain = document.getElementById('tab-domain');
const refreshBtn = document.getElementById('refresh-btn');
const alertBtn = document.getElementById('alert-btn');

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadTabInfo();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    refreshBtn.addEventListener('click', loadTabInfo);
    alertBtn.addEventListener('click', showAlert);
}

// Load current tab information
async function loadTabInfo() {
    try {
        // Set loading state
        setLoadingState(true);
        
        // Get current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (tab) {
            // Extract domain from URL
            let domain = 'Unknown';
            try {
                const url = new URL(tab.url);
                domain = url.hostname;
            } catch (e) {
                console.log('Could not parse URL:', tab.url);
            }
            
            // Update UI with tab information
            updateTabInfo({
                title: tab.title || 'No title',
                url: tab.url || 'No URL',
                domain: domain
            });
        } else {
            updateTabInfo({
                title: 'No active tab',
                url: 'N/A',
                domain: 'N/A'
            });
        }
    } catch (error) {
        console.error('Error loading tab info:', error);
        updateTabInfo({
            title: 'Error loading tab info',
            url: 'Error',
            domain: 'Error'
        });
    } finally {
        setLoadingState(false);
    }
}

// Update tab information in UI
function updateTabInfo(info) {
    tabTitle.textContent = info.title;
    tabUrl.textContent = info.url;
    tabDomain.textContent = info.domain;
    
    // Add tooltips for long URLs
    if (info.url.length > 50) {
        tabUrl.title = info.url;
    }
}

// Set loading state
function setLoadingState(isLoading) {
    const elements = [tabTitle, tabUrl, tabDomain];
    
    elements.forEach(element => {
        if (isLoading) {
            element.classList.add('loading');
            element.textContent = 'Loading...';
        } else {
            element.classList.remove('loading');
        }
    });
    
    refreshBtn.disabled = isLoading;
    refreshBtn.textContent = isLoading ? 'Loading...' : 'Refresh Info';
}

// Show alert with current tab info
async function showAlert() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        const message = `Tab Information:
        
Title: ${tab.title || 'No title'}
URL: ${tab.url || 'No URL'}
Domain: ${tab.url ? new URL(tab.url).hostname : 'Unknown'}

Extension is working correctly! 🎉`;
        
        alert(message);
    } catch (error) {
        alert('Error: Could not get tab information. Make sure you have the necessary permissions.');
        console.error('Alert error:', error);
    }
}

// Utility function to truncate long text
function truncateText(text, maxLength = 50) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Refresh on R key
    if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        loadTabInfo();
    }
    
    // Alert on Space key
    if (event.key === ' ') {
        event.preventDefault();
        showAlert();
    }
});
