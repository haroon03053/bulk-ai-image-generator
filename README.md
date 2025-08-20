# Bulk AI Image Generator - Free Tool

A powerful, user-friendly **FREE** tool for generating multiple AI images from prompts using your own Google Imagen API keys. This tool features automatic API key rotation, bulk processing, and a beautiful gallery interface.

## 🆓 **100% Free to Use**

- ✅ **No registration required**
- ✅ **No server costs**
- ✅ **No data collection**
- ✅ **Runs entirely in your browser**
- ✅ **You provide your own API keys**
- ✅ **Open source and transparent**

## 🔒 **Privacy & Security**

- **API keys stored locally** in your browser only
- **No data sent to external servers** (except API calls)
- **No tracking or analytics**
- **Open source code** - you can inspect everything
- **No account creation needed**

## Features

### 🔑 API Key Manager
- **Multiple API Keys**: Add and manage multiple Google Imagen API keys
- **Automatic Rotation**: Seamlessly switches to the next key when one is exhausted
- **Safe Storage**: API keys are stored locally in your browser
- **Visual Status**: See which key is currently active

### 📝 Prompt Input
- **Direct Input**: Paste prompts directly into the text area (one per line)
- **File Upload**: Upload a .txt file with prompts (one per line)
- **Drag & Drop**: Simply drag and drop your prompt file
- **Auto-save**: Prompts are automatically saved to your browser

### ⚙️ Generation Controls
- **Images per Prompt**: Choose 1-5 images per prompt
- **Aspect Ratios**: Square (1:1), Portrait (3:4), Landscape (4:3), Cinematic (16:9)
- **Real-time Progress**: See generation progress with detailed status

### 🖼️ Gallery & Output
- **Beautiful Gallery**: View all generated images in a responsive grid
- **Individual Downloads**: Download single images with one click
- **Bulk Download**: Download all images as a ZIP file
- **Image Management**: Remove individual images or clear the entire gallery

### 🛡️ Reliability
- **Automatic Retry**: If one API key fails, automatically tries the next
- **Error Handling**: Clear error messages and graceful failure handling
- **Progress Tracking**: Real-time progress bar and status updates

## Quick Start

### 1. Setup
1. Download or clone this repository
2. Open `index.html` in your web browser
3. No server setup required - runs entirely in your browser!

### 2. Get Your API Keys
1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Create a new API key for Imagen
4. Copy your API key and paste it in the tool
5. Add multiple keys for better reliability (recommended)

### 3. Add Prompts
**Option A: Direct Input**
1. Go to the "Prompt Input" section
2. Type or paste your prompts (one per line)
3. Example:
   ```
   A beautiful sunset over mountains
   A futuristic city skyline
   A cozy coffee shop interior
   ```

**Option B: File Upload**
1. Click the "File Upload" tab
2. Upload a .txt file with your prompts (one per line)
3. Or drag and drop the file directly

### 4. Configure Settings
1. Choose how many images to generate per prompt (1-5)
2. Select your preferred aspect ratio
3. Click "Generate Images"

### 5. Download Results
- **Single Image**: Click the "Download" button on any image card
- **All Images**: Click "Download All (.zip)" to get everything in one file

## API Integration

### ✅ **Real Google Imagen API Integration**

The tool now uses the **actual Google Imagen API** - no simulation! It connects directly to Google's AI Studio API to generate real images.

**Features:**
- ✅ **Real API calls** to Google Imagen
- ✅ **Same quality** as Google AI Studio
- ✅ **Proper error handling** for API limits
- ✅ **Automatic retry** with multiple API keys
- ✅ **Blob-based downloads** for better quality

**API Endpoint:** `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0:generateContent`

### API Key Requirements
- Valid Google Imagen API key
- Proper API permissions for image generation
- Sufficient quota for your generation needs

## Keyboard Shortcuts

- **Ctrl/Cmd + Enter**: Start generation
- **Ctrl/Cmd + S**: Download all images (when available)

## Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge

## File Structure

```
bulk-ai-image-generator/
├── index.html          # Main application file
├── styles.css          # Styling and responsive design
├── script.js           # Application logic and functionality
└── README.md           # This file
```

## Local Storage

The application uses browser localStorage to save:
- API keys (encrypted display only)
- Current prompts
- Application preferences

**Note**: API keys are stored locally in your browser. Clear your browser data to remove them.

## Troubleshooting

### Common Issues

1. **"No API keys available"**
   - Add at least one API key in the API Key Manager section

2. **"Generation failed"**
   - Check your API key validity
   - Ensure you have sufficient API quota
   - Try adding additional API keys

3. **Images not downloading**
   - Check your browser's download settings
   - Ensure pop-up blockers are disabled for this site

4. **Slow generation**
   - This is normal for AI image generation
   - The tool shows real-time progress
   - Consider reducing the number of images per prompt

### Performance Tips

- Use multiple API keys for faster bulk generation
- Start with fewer images per prompt for testing
- Clear the gallery periodically to free up memory

## Customization

### Styling
Modify `styles.css` to customize the appearance:
- Colors and themes
- Layout and spacing
- Responsive breakpoints

### Functionality
Extend `script.js` to add features:
- Additional aspect ratios
- More generation options
- Custom export formats

## Security Notes

- API keys are stored locally in your browser
- No data is sent to external servers (except API calls)
- Use HTTPS when hosting on a web server
- Regularly rotate your API keys

## Support

For issues or feature requests:
1. Check the troubleshooting section above
2. Verify your API key and permissions
3. Test with a single prompt first

## 🤝 **Support & Community**

- **Free to use** - No hidden costs or subscriptions
- **Open source** - Contribute or modify as needed
- **Self-hosted** - Run on your own server if desired
- **Privacy-focused** - Your data stays on your device

## 📄 **License**

This project is open source and available under the MIT License.

## 💡 **Why This Tool?**

- **No monthly fees** - Unlike many AI image tools
- **No usage limits** - Only limited by your API quota
- **Complete control** - You own your API keys and data
- **Bulk processing** - Generate hundreds of images efficiently
- **Professional quality** - Same API as Google's Imagen

---

**Start creating amazing AI images for free! 🎨✨**
