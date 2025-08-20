// Enhanced version with actual Google Imagen API integration
// Replace the simulateImageGeneration function in script.js with this implementation

async function generateImageWithImagenAPI(prompt, aspectRatio, apiKey) {
    // Convert aspect ratio to width and height
    const dimensions = getDimensionsFromAspectRatio(aspectRatio);
    
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0:generateContent', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `Generate an image: ${prompt}`
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
            ]
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    
    // Extract image data from response
    const imageData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!imageData) {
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

// Enhanced download function that works with blob URLs
async function downloadImage(imageId) {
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

// Enhanced bulk download function
async function downloadAllImages() {
    if (generatedImages.length === 0) return;

    try {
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

// Enhanced error handling for API calls
async function generateImage(prompt, aspectRatio) {
    let attempts = 0;
    const maxAttempts = apiKeys.length;

    while (attempts < maxAttempts) {
        const apiKey = getNextApiKey();
        if (!apiKey) {
            throw new Error('No API keys available');
        }

        try {
            // Use actual API call instead of simulation
            const imageData = await generateImageWithImagenAPI(prompt, aspectRatio, apiKey);
            return imageData;
        } catch (error) {
            attempts++;
            console.warn(`API key failed (${attempts}/${maxAttempts}): ${error.message}`);
            
            // Check if it's a quota/rate limit error
            if (error.message.includes('quota') || error.message.includes('rate limit') || error.message.includes('429')) {
                console.log('Quota exceeded, trying next key...');
            } else if (error.message.includes('401') || error.message.includes('403')) {
                console.log('Invalid API key, trying next key...');
            } else {
                console.log('API error, trying next key...');
            }
            
            if (attempts >= maxAttempts) {
                throw new Error(`All API keys have been exhausted. Last error: ${error.message}`);
            }
        }
    }
}

// Enhanced progress tracking with more detailed status
function updateProgress(current) {
    const total = parseInt(imagesPerPrompt.value) * getPrompts().length;
    const percentage = (current / total) * 100;
    progressFill.style.width = percentage + '%';
    progressText.textContent = `${current} / ${total} completed`;
    
    // Add estimated time remaining
    if (current > 0) {
        const elapsed = Date.now() - startTime;
        const avgTimePerImage = elapsed / current;
        const remaining = (total - current) * avgTimePerImage;
        const remainingMinutes = Math.round(remaining / 60000);
        
        if (remainingMinutes > 0) {
            currentPrompt.textContent += ` (Est. ${remainingMinutes} min remaining)`;
        }
    }
}

// Add start time tracking
let startTime = 0;

function showProgressSection(total) {
    startTime = Date.now();
    progressSection.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = `0 / ${total} completed`;
    currentPrompt.textContent = 'Processing: ';
}

// Enhanced API key validation
async function validateApiKey(apiKey) {
    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
            headers: {
                'Authorization': `Bearer ${apiKey}`
            }
        });
        
        return response.ok;
    } catch (error) {
        return false;
    }
}

// Enhanced addApiKey function with validation
async function addApiKeyWithValidation() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        showError('Please enter an API key');
        return;
    }

    if (apiKeys.includes(key)) {
        showError('This API key is already added');
        return;
    }

    // Show loading state
    addApiKeyBtn.disabled = true;
    addApiKeyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validating...';

    try {
        const isValid = await validateApiKey(key);
        if (!isValid) {
            showError('Invalid API key. Please check your key and try again.');
            return;
        }

        apiKeys.push(key);
        apiKeyInput.value = '';
        saveApiKeysToStorage();
        updateApiKeysDisplay();
        showSuccess('API key validated and added successfully');
    } catch (error) {
        showError('Failed to validate API key: ' + error.message);
    } finally {
        addApiKeyBtn.disabled = false;
        addApiKeyBtn.innerHTML = '<i class="fas fa-plus"></i> Add Key';
    }
}

// Usage instructions for integration:
/*
To use this enhanced version:

1. Replace the simulateImageGeneration function in script.js with generateImageWithImagenAPI
2. Replace the generateImage function with the enhanced version above
3. Replace the downloadImage and downloadAllImages functions with the enhanced versions
4. Optionally replace addApiKey with addApiKeyWithValidation for key validation

The enhanced version includes:
- Actual Google Imagen API integration
- Better error handling and retry logic
- Blob-based image storage for better download handling
- API key validation
- More detailed progress tracking
- Enhanced error messages
*/
