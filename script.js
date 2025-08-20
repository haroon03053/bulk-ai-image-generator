// Global variables
let apiKeys = [];
let currentKeyIndex = 0;
let generatedImages = [];
let isGenerating = false;

// DOM elements
const apiKeyInput = document.getElementById('apiKeyInput');
const addApiKeyBtn = document.getElementById('addApiKey');
const apiKeysList = document.getElementById('apiKeysList');
const promptTextarea = document.getElementById('promptTextarea');
const promptFile = document.getElementById('promptFile');
const uploadZone = document.getElementById('uploadZone');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const promptCount = document.getElementById('promptCount');
const imagesPerPrompt = document.getElementById('imagesPerPrompt');
const aspectRatio = document.getElementById('aspectRatio');
const generateBtn = document.getElementById('generateBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const currentPrompt = document.getElementById('currentPrompt');
const imageGallery = document.getElementById('imageGallery');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const clearGalleryBtn = document.getElementById('clearGalleryBtn');
const errorModal = document.getElementById('errorModal');
const errorMessage = document.getElementById('errorMessage');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    loadApiKeysFromStorage();
    updateApiKeysDisplay();
    showEmptyGalleryState();
    
    // Add test API key button for debugging
    addTestApiKeyButton();
});

// Add a test button to help debug API issues
function addTestApiKeyButton() {
    const testButton = document.createElement('button');
    testButton.textContent = 'Test API Key';
    testButton.className = 'btn btn-secondary';
    testButton.style.marginLeft = '10px';
    testButton.onclick = testApiKey;
    
    const apiKeyInput = document.getElementById('apiKeyInput');
    apiKeyInput.parentNode.appendChild(testButton);
}

async function testApiKey() {
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    if (!apiKey) {
        showError('Please enter an API key to test');
        return;
    }
    
    try {
        showSuccess('Testing API key...');
        const testPrompt = 'A simple red circle';
        const result = await generateImageWithImagenAPI(testPrompt, '1:1', apiKey);
        showSuccess('API key works! Test image generated successfully.');
        
        // Add test image to gallery
        addImageToGallery(result, testPrompt);
    } catch (error) {
        showError(`API key test failed: ${error.message}`);
        console.error('API Test Error:', error);
    }
}

// Event Listeners
function initializeEventListeners() {
    // API Key management
    addApiKeyBtn.addEventListener('click', addApiKey);
    apiKeyInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addApiKey();
        }
    });

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // File upload
    promptFile.addEventListener('change', handleFileUpload);
    uploadZone.addEventListener('click', () => promptFile.click());
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('drop', handleDrop);

    // Generation
    generateBtn.addEventListener('click', startGeneration);

    // Gallery controls
    downloadAllBtn.addEventListener('click', downloadAllImages);
    clearGalleryBtn.addEventListener('click', clearGallery);

    // Modal
    document.querySelector('.close').addEventListener('click', closeErrorModal);
    window.addEventListener('click', function(e) {
        if (e.target === errorModal) {
            closeErrorModal();
        }
    });
}

// API Key Management
function addApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        showError('Please enter an API key');
        return;
    }

    if (apiKeys.includes(key)) {
        showError('This API key is already added');
        return;
    }

    apiKeys.push(key);
    apiKeyInput.value = '';
    saveApiKeysToStorage();
    updateApiKeysDisplay();
    showSuccess('API key added successfully');
}

function removeApiKey(index) {
    apiKeys.splice(index, 1);
    if (currentKeyIndex >= apiKeys.length) {
        currentKeyIndex = 0;
    }
    saveApiKeysToStorage();
    updateApiKeysDisplay();
}

function updateApiKeysDisplay() {
    apiKeysList.innerHTML = '';
    
    if (apiKeys.length === 0) {
        apiKeysList.innerHTML = '<p style="color: #a0aec0; font-style: italic;">No API keys added yet</p>';
        return;
    }

    apiKeys.forEach((key, index) => {
        const keyItem = document.createElement('div');
        keyItem.className = `api-key-item ${index === currentKeyIndex ? 'active' : ''}`;
        
        const keyPreview = key.substring(0, 8) + '...' + key.substring(key.length - 4);
        const status = index === currentKeyIndex ? ' (Active)' : '';
        
        keyItem.innerHTML = `
            <i class="fas fa-key"></i>
            <span class="key-preview">${keyPreview}${status}</span>
            <button class="remove-btn" onclick="removeApiKey(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        apiKeysList.appendChild(keyItem);
    });
}

function getNextApiKey() {
    if (apiKeys.length === 0) {
        return null;
    }
    
    const key = apiKeys[currentKeyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
    updateApiKeysDisplay();
    return key;
}

// Storage Management
function saveApiKeysToStorage() {
    localStorage.setItem('bulkAiGenerator_apiKeys', JSON.stringify(apiKeys));
}

function loadApiKeysFromStorage() {
    const saved = localStorage.getItem('bulkAiGenerator_apiKeys');
    if (saved) {
        apiKeys = JSON.parse(saved);
    }
}

// Tab Management
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// File Upload Management
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'text/plain' && !file.name.endsWith('.txt')) {
        showError('Please upload a .txt file');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        const prompts = content.split('\n').filter(line => line.trim());
        
        promptTextarea.value = prompts.join('\n');
        showFileInfo(file.name, prompts.length);
    };
    reader.readAsText(file);
}

function handleDragOver(e) {
    e.preventDefault();
    uploadZone.style.borderColor = '#667eea';
    uploadZone.style.background = '#f7fafc';
}

function handleDrop(e) {
    e.preventDefault();
    uploadZone.style.borderColor = '#cbd5e0';
    uploadZone.style.background = 'white';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        promptFile.files = files;
        handleFileUpload({ target: { files: files } });
    }
}

function showFileInfo(name, count) {
    fileName.textContent = name;
    promptCount.textContent = count;
    fileInfo.style.display = 'block';
    uploadZone.style.display = 'none';
}

// Prompt Processing
function getPrompts() {
    const text = promptTextarea.value.trim();
    if (!text) {
        showError('Please enter some prompts');
        return null;
    }
    
    return text.split('\n').filter(line => line.trim());
}

// Image Generation
async function startGeneration() {
    if (isGenerating) {
        showError('Generation already in progress');
        return;
    }

    if (apiKeys.length === 0) {
        showError('Please add at least one API key');
        return;
    }

    const prompts = getPrompts();
    if (!prompts) return;

    const imagesPerPromptValue = parseInt(imagesPerPrompt.value);
    const aspectRatioValue = aspectRatio.value;

    isGenerating = true;
    generateBtn.disabled = true;
    showProgressSection(prompts.length * imagesPerPromptValue);

    try {
        for (let i = 0; i < prompts.length; i++) {
            const prompt = prompts[i];
            currentPrompt.textContent = `Processing: ${prompt}`;
            
            for (let j = 0; j < imagesPerPromptValue; j++) {
                const imageData = await generateImage(prompt, aspectRatioValue);
                if (imageData) {
                    addImageToGallery(imageData, prompt);
                }
                
                updateProgress(i * imagesPerPromptValue + j + 1);
            }
        }
        
        showSuccess('All images generated successfully!');
    } catch (error) {
        showError('Generation failed: ' + error.message);
    } finally {
        isGenerating = false;
        generateBtn.disabled = false;
        hideProgressSection();
    }
}

async function generateImage(prompt, aspectRatio) {
    let attempts = 0;
    const maxAttempts = apiKeys.length;

    while (attempts < maxAttempts) {
        const apiKey = getNextApiKey();
        if (!apiKey) {
            throw new Error('No API keys available');
        }

        try {
            // Use actual Google Imagen API call
            const imageData = await generateImageWithImagenAPI(prompt, aspectRatio, apiKey);
            return imageData;
        } catch (error) {
            attempts++;
            console.warn(`API key failed, trying next one... (${attempts}/${maxAttempts})`);
            
            if (attempts >= maxAttempts) {
                // If all API keys fail, show a helpful error message
                console.error('All API keys failed. Error details:', error);
                throw new Error(`All API keys failed. Please check your API keys and try again. Error: ${error.message}`);
            }
        }
    }
}

async function generateImageWithImagenAPI(prompt, aspectRatio, apiKey) {
    // Convert aspect ratio to width and height
    const dimensions = getDimensionsFromAspectRatio(aspectRatio);
    
    // Use the correct Google Imagen API endpoint
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.4,
                topK: 32,
                topP: 1,
                maxOutputTokens: 2048
            }
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Details:', errorData);
        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    // Extract image data from response
    const imageData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!imageData) {
        console.error('No image data in response:', data);
        throw new Error('No image data received from API');
    }

    // Convert base64 to blob URL
    const imageBlob = base64ToBlob(imageData.data, imageData.mimeType);
    const imageUrl = URL.createObjectURL(imageBlob);

    return {
        id: Date.now() + Math.random(),
        prompt: prompt,
        aspectRatio: aspectRatio,
        imageUrl: imageUrl,
        timestamp: new Date().toISOString(),
        blob: imageBlob // Store blob for download
    };
}

function getDimensionsFromAspectRatio(aspectRatio) {
    const baseSize = 1024; // Base size for the image
    
    switch (aspectRatio) {
        case '1:1':
            return { width: baseSize, height: baseSize };
        case '3:4':
            return { width: Math.round(baseSize * 0.75), height: baseSize };
        case '4:3':
            return { width: baseSize, height: Math.round(baseSize * 0.75) };
        case '16:9':
            return { width: baseSize, height: Math.round(baseSize * 0.5625) };
        default:
            return { width: baseSize, height: baseSize };
    }
}

function base64ToBlob(base64, mimeType) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
}

// Progress Management
function showProgressSection(total) {
    progressSection.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = `0 / ${total} completed`;
    currentPrompt.textContent = 'Processing: ';
}

function updateProgress(current) {
    const total = parseInt(imagesPerPrompt.value) * getPrompts().length;
    const percentage = (current / total) * 100;
    progressFill.style.width = percentage + '%';
    progressText.textContent = `${current} / ${total} completed`;
}

function hideProgressSection() {
    progressSection.style.display = 'none';
}

// Gallery Management
function addImageToGallery(imageData, prompt) {
    generatedImages.push(imageData);
    
    const imageCard = document.createElement('div');
    imageCard.className = 'image-card';
    imageCard.innerHTML = `
        <div class="image-container">
            <img src="${imageData.imageUrl}" alt="${prompt}" loading="lazy">
        </div>
        <div class="image-info">
            <div class="image-prompt">${prompt}</div>
            <div class="image-actions">
                <button class="btn btn-secondary" onclick="downloadImage('${imageData.id}')">
                    <i class="fas fa-download"></i> Download
                </button>
                <button class="btn btn-danger" onclick="removeImage('${imageData.id}')">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `;
    
    imageGallery.appendChild(imageCard);
    updateGalleryControls();
}

function removeImage(imageId) {
    const index = generatedImages.findIndex(img => img.id === imageId);
    if (index > -1) {
        generatedImages.splice(index, 1);
        const imageCard = document.querySelector(`[onclick="downloadImage('${imageId}')"]`).closest('.image-card');
        imageCard.remove();
        updateGalleryControls();
    }
}

function updateGalleryControls() {
    if (generatedImages.length > 0) {
        downloadAllBtn.style.display = 'inline-flex';
        showGalleryContent();
    } else {
        downloadAllBtn.style.display = 'none';
        showEmptyGalleryState();
    }
}

function showEmptyGalleryState() {
    imageGallery.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-images"></i>
            <h3>No images generated yet</h3>
            <p>Add API keys and prompts, then click "Generate Images" to get started</p>
        </div>
    `;
}

function showGalleryContent() {
    // Content is already there, just ensure it's visible
}

function clearGallery() {
    if (confirm('Are you sure you want to clear all generated images?')) {
        generatedImages = [];
        imageGallery.innerHTML = '';
        updateGalleryControls();
    }
}

// Download Functions
function downloadImage(imageId) {
    const imageData = generatedImages.find(img => img.id === imageId);
    if (!imageData) return;

    const link = document.createElement('a');
    
    if (imageData.blob) {
        // Use blob for download
        link.href = URL.createObjectURL(imageData.blob);
        link.download = `image_${imageId}_${imageData.prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    } else {
        // Fallback to image URL
        link.href = imageData.imageUrl;
        link.download = `image_${imageId}.jpg`;
    }
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    if (imageData.blob) {
        URL.revokeObjectURL(link.href);
    }
}

async function downloadAllImages() {
    if (generatedImages.length === 0) return;

    try {
        // Create a zip file using JSZip
        const JSZip = await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
        const zip = new JSZip.default();

        // Add each image to the zip
        for (const imageData of generatedImages) {
            let blob;
            
            if (imageData.blob) {
                // Use stored blob
                blob = imageData.blob;
            } else {
                // Fetch from URL
                const response = await fetch(imageData.imageUrl);
                blob = await response.blob();
            }
            
            const filename = `image_${imageData.id}_${imageData.prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
            zip.file(filename, blob);
        }

        // Generate and download the zip file
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipBlob);
        link.download = `bulk_ai_images_${new Date().toISOString().split('T')[0]}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

        showSuccess('All images downloaded successfully!');
    } catch (error) {
        showError('Failed to download images: ' + error.message);
    }
}

// Utility Functions
function showError(message) {
    errorMessage.textContent = message;
    errorModal.style.display = 'block';
}

function closeErrorModal() {
    errorModal.style.display = 'none';
}

function showSuccess(message) {
    // Create a temporary success notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #68d391;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 1001;
        font-weight: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'Enter':
                if (!isGenerating) {
                    e.preventDefault();
                    startGeneration();
                }
                break;
            case 's':
                e.preventDefault();
                if (generatedImages.length > 0) {
                    downloadAllImages();
                }
                break;
        }
    }
});

// Auto-save prompts to localStorage
promptTextarea.addEventListener('input', function() {
    localStorage.setItem('bulkAiGenerator_prompts', this.value);
});

// Load saved prompts
const savedPrompts = localStorage.getItem('bulkAiGenerator_prompts');
if (savedPrompts) {
    promptTextarea.value = savedPrompts;
}
