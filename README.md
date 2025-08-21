# YouTube Filter Pro

A Chrome extension that helps you focus on regular video content by filtering out courses, podcasts, and playlists from YouTube.

## Features

- **Course Filter**: Hide educational courses and tutorials from YouTube
- **Podcast Filter**: Remove podcast episodes and audio-only content
- **Playlist Filter**: Hide playlists from recommendations and search results
- **Real-time Filtering**: Works dynamically as you browse YouTube
- **Session Counter**: Track how many items have been filtered
- **Persistent Settings**: Your preferences are saved across browser sessions

## Installation Instructions

### Method 1: Load as Unpacked Extension (Developer Mode)

1. **Download the Extension**
   - Download all extension files to a folder on your computer
   - Make sure you have all these files in the same directory:
     - `manifest.json`
     - `popup.html`
     - `popup.js`
     - `content.js`
     - `icon16.png`
     - `icon48.png`
     - `icon128.png`
     - `README.md`

2. **Enable Developer Mode in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Toggle on "Developer mode" in the top-right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

4. **Pin the Extension (Optional)**
   - Click the puzzle piece icon in Chrome's toolbar
   - Find "YouTube Filter Pro" and click the pin icon to keep it visible

### Method 2: Package and Install (Advanced)

1. **Package the Extension**
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Pack extension"
   - Select the extension folder
   - This creates a `.crx` file

2. **Install the Package**
   - Drag and drop the `.crx` file onto the extensions page
   - Confirm the installation when prompted

## How to Use

1. **Navigate to YouTube**
   - Go to youtube.com in your Chrome browser

2. **Open the Extension**
   - Click the YouTube Filter Pro icon in your toolbar
   - You'll see a popup with three toggle switches

3. **Configure Filters**
   - **Filter Courses**: Toggle to hide/show educational content
   - **Filter Podcasts**: Toggle to hide/show podcast episodes
   - **Filter Playlists**: Toggle to hide/show playlist content

4. **Monitor Activity**
   - The bottom of the popup shows how many items have been filtered in your current session
   - Filters work in real-time as you browse YouTube

## Supported YouTube Pages

The extension works on:
- YouTube homepage
- Search results pages
- Channel pages
- Trending pages
- Subscription feed
- Watch pages (recommended videos sidebar)

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension standard)
- **Permissions**: Storage (for settings), ActiveTab (for YouTube access)
- **Content Script**: Runs on all YouTube pages to filter content
- **MutationObserver**: Monitors dynamic content loading
- **Chrome Storage Sync**: Syncs settings across your Chrome devices

## Troubleshooting

### Extension Not Working
- Refresh the YouTube page after installing
- Check that the extension is enabled in `chrome://extensions/`
- Ensure you're on a YouTube page (*.youtube.com)

### Filters Not Applying
- Open the extension popup and verify your filter settings
- Try toggling filters off and on again
- Some content may load after filtering - the extension will catch it within a few seconds

### Settings Not Saving
- Check that Chrome has permission to use storage
- Try restarting Chrome if settings aren't persisting

## Privacy

This extension:
- Only accesses YouTube pages
- Stores settings locally in Chrome
- Does not collect or transmit any personal data
- Does not modify YouTube's servers or your account

## Support

For issues or feature requests, please check that:
1. You're using the latest version of Chrome
2. The extension is properly installed and enabled
3. You're on a supported YouTube page

## Version History

- **v1.0**: Initial release with course, podcast, and playlist filtering