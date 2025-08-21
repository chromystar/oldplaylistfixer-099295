// YouTube Filter Pro - Content Script
// Filters YouTube content based on user preferences

class YouTubeFilter {
  constructor() {
    this.settings = {
      filterCourses: true,
      filterPodcasts: true,
      filterPlaylists: true
    };
    this.filterCount = 0;
    this.observer = null;
    
    this.init();
  }

  async init() {
    // Load settings from storage
    await this.loadSettings();
    
    // Apply initial filtering
    this.applyFilters();
    
    // Set up mutation observer for dynamic content
    this.setupObserver();
    
    // Listen for settings updates
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'settingsUpdated') {
        this.loadSettings().then(() => {
          this.applyFilters();
        });
      }
    });
  }

  async loadSettings() {
    const stored = await chrome.storage.sync.get({
      filterCourses: true,
      filterPodcasts: true,
      filterPlaylists: true,
      filterCount: 0
    });
    
    this.settings = {
      filterCourses: stored.filterCourses,
      filterPodcasts: stored.filterPodcasts,
      filterPlaylists: stored.filterPlaylists
    };
    this.filterCount = stored.filterCount;
  }

  setupObserver() {
    // Disconnect existing observer if it exists
    if (this.observer) {
      this.observer.disconnect();
    }

    // Create new mutation observer to watch for dynamically loaded content
    this.observer = new MutationObserver((mutations) => {
      let shouldFilter = false;
      
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check if new content was added that might need filtering
            if (node.matches && (
              node.matches('ytd-video-renderer') ||
              node.matches('ytd-compact-video-renderer') ||
              node.matches('ytd-grid-video-renderer') ||
              node.matches('ytd-playlist-renderer') ||
              node.matches('ytd-radio-renderer') ||
              node.matches('[class*="video"]') ||
              node.querySelector('ytd-video-renderer, ytd-compact-video-renderer, ytd-grid-video-renderer, ytd-playlist-renderer, ytd-radio-renderer')
            )) {
              shouldFilter = true;
            }
          }
        });
      });

      if (shouldFilter) {
        // Debounce filtering to avoid excessive calls
        clearTimeout(this.filterTimeout);
        this.filterTimeout = setTimeout(() => {
          this.applyFilters();
        }, 100);
      }
    });

    // Start observing
    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  applyFilters() {
    // Get all video containers on the page
    const videoContainers = document.querySelectorAll(`
      ytd-video-renderer,
      ytd-compact-video-renderer,
      ytd-grid-video-renderer,
      ytd-playlist-renderer,
      ytd-radio-renderer,
      ytd-rich-item-renderer,
      ytd-movie-renderer
    `);

    videoContainers.forEach(container => {
      this.filterContainer(container);
    });

    this.updateFilterCount();
  }

  filterContainer(container) {
    // Skip if already processed
    if (container.hasAttribute('data-yf-processed')) {
      return;
    }

    let shouldHide = false;
    let reason = '';

    // Get text content for analysis
    const textContent = container.textContent.toLowerCase();
    const titleElement = container.querySelector('#video-title, #video-title-link, h3 a, .ytd-playlist-header-renderer #text');
    const title = titleElement ? titleElement.textContent.toLowerCase() : '';

    // Check for course content
    if (this.settings.filterCourses && this.isCourseContent(title, textContent, container)) {
      shouldHide = true;
      reason = 'course';
    }
    
    // Check for podcast content
    if (this.settings.filterPodcasts && this.isPodcastContent(title, textContent, container)) {
      shouldHide = true;
      reason = 'podcast';
    }
    
    // Check for playlist content
    if (this.settings.filterPlaylists && this.isPlaylistContent(container)) {
      shouldHide = true;
      reason = 'playlist';
    }

    // Apply filtering
    if (shouldHide) {
      this.hideElement(container, reason);
      this.filterCount++;
    } else {
      this.showElement(container);
    }

    // Mark as processed
    container.setAttribute('data-yf-processed', 'true');
  }

  isCourseContent(title, textContent, container) {
    const courseKeywords = [
      'course', 'tutorial', 'lesson', 'learn', 'learning', 'education',
      'class', 'training', 'guide', 'how to', 'step by step',
      'masterclass', 'bootcamp', 'certification', 'beginner', 'advanced',
      'complete guide', 'full course', 'crash course', 'explained',
      'programming', 'coding', 'development', 'coding tutorial'
    ];

    // Check for course indicators in badges or metadata
    const badges = container.querySelectorAll('.badge-style-type-simple, .ytd-badge-supported-renderer');
    for (const badge of badges) {
      if (badge.textContent.toLowerCase().includes('course')) {
        return true;
      }
    }

    // Check title and description for course keywords
    return courseKeywords.some(keyword => 
      title.includes(keyword) || textContent.includes(keyword)
    );
  }

  isPodcastContent(title, textContent, container) {
    const podcastKeywords = [
      'podcast', 'episode', 'ep.', 'interview', 'talk show',
      'audio only', 'radio show', 'discussion', 'conversation',
      'chat with', 'speaks with', 'talks to', 'podcast episode'
    ];

    // Check for audio-only indicators
    const audioIndicators = container.querySelectorAll('[aria-label*="audio"], [title*="audio"]');
    if (audioIndicators.length > 0) {
      return true;
    }

    // Check for podcast-specific metadata
    const metadata = container.querySelector('.ytd-video-meta-block');
    if (metadata && metadata.textContent.toLowerCase().includes('podcast')) {
      return true;
    }

    return podcastKeywords.some(keyword => 
      title.includes(keyword) || textContent.includes(keyword)
    );
  }

  isPlaylistContent(container) {
    // Check if it's a playlist renderer
    if (container.matches('ytd-playlist-renderer, ytd-radio-renderer')) {
      return true;
    }

    // Check for playlist indicators
    const playlistIndicators = container.querySelectorAll(
      '[aria-label*="playlist"], [title*="playlist"], .ytd-thumbnail-overlay-side-panel-renderer'
    );
    
    return playlistIndicators.length > 0;
  }

  hideElement(element, reason) {
    element.style.display = 'none';
    element.setAttribute('data-yf-filtered', reason);
    element.setAttribute('data-yf-original-display', element.style.display || 'block');
  }

  showElement(element) {
    if (element.hasAttribute('data-yf-filtered')) {
      element.style.display = element.getAttribute('data-yf-original-display') || 'block';
      element.removeAttribute('data-yf-filtered');
      element.removeAttribute('data-yf-original-display');
    }
  }

  updateFilterCount() {
    // Send updated count to popup
    chrome.runtime.sendMessage({
      type: 'updateFilterCount',
      count: this.filterCount
    }).catch(() => {
      // Popup might not be open, ignore error
    });

    // Save to storage
    chrome.storage.sync.set({ filterCount: this.filterCount });
  }
}

// Initialize the filter when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new YouTubeFilter();
  });
} else {
  new YouTubeFilter();
}