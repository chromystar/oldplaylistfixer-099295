// YouTube Filter Pro - Popup Script
// Manages the extension popup interface and settings

document.addEventListener('DOMContentLoaded', async () => {
  // Get references to toggle switches
  const courseToggle = document.getElementById('courseToggle');
  const podcastToggle = document.getElementById('podcastToggle');
  const playlistToggle = document.getElementById('playlistToggle');
  const filterCount = document.getElementById('filterCount');

  // Load saved settings from Chrome storage
  const settings = await chrome.storage.sync.get({
    filterCourses: true,
    filterPodcasts: true,
    filterPlaylists: true,
    filterCount: 0
  });

  // Apply saved settings to toggles
  updateToggleState(courseToggle, settings.filterCourses);
  updateToggleState(podcastToggle, settings.filterPodcasts);
  updateToggleState(playlistToggle, settings.filterPlaylists);
  filterCount.textContent = settings.filterCount;

  // Add click event listeners to toggles
  courseToggle.addEventListener('click', () => {
    const newState = !courseToggle.classList.contains('active');
    updateToggleState(courseToggle, newState);
    saveSetting('filterCourses', newState);
    notifyContentScript();
  });

  podcastToggle.addEventListener('click', () => {
    const newState = !podcastToggle.classList.contains('active');
    updateToggleState(podcastToggle, newState);
    saveSetting('filterPodcasts', newState);
    notifyContentScript();
  });

  playlistToggle.addEventListener('click', () => {
    const newState = !playlistToggle.classList.contains('active');
    updateToggleState(playlistToggle, newState);
    saveSetting('filterPlaylists', newState);
    notifyContentScript();
  });

  // Listen for filter count updates from content script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'updateFilterCount') {
      filterCount.textContent = message.count;
      chrome.storage.sync.set({ filterCount: message.count });
    }
  });
});

// Update visual state of toggle switch
function updateToggleState(toggle, isActive) {
  if (isActive) {
    toggle.classList.add('active');
  } else {
    toggle.classList.remove('active');
  }
}

// Save setting to Chrome storage
async function saveSetting(key, value) {
  await chrome.storage.sync.set({ [key]: value });
}

// Notify content script of setting changes
async function notifyContentScript() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url.includes('youtube.com')) {
      chrome.tabs.sendMessage(tab.id, { type: 'settingsUpdated' });
    }
  } catch (error) {
    console.log('Could not notify content script:', error);
  }
}