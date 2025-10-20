const qrText = document.getElementById('qr-text');
const inputSlider = document.getElementById('input-slider');
const sliderValueSpan = document.getElementById('sliderValue');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const qrContainer = document.getElementById('qr-code-container');
const foregroundColorInput = document.getElementById('foregroundColor');
const backgroundColorInput = document.getElementById('backgroundColor');
const errorCorrectionOptions = document.querySelector('.error-correction-options');
const filenameInput = document.getElementById('filenameInput');
const downloadFormatSelect = document.getElementById('downloadFormat');
const inputError = document.getElementById('inputError');

let qrCodeInstance = null;
let currentSize = inputSlider.value;
let currentForegroundColor = foregroundColorInput.value;
let currentBackgroundColor = backgroundColorInput.value;
let currentErrorCorrection = "M"; // Default to Medium

// --- Initial Setup and Event Listeners ---

// Update slider value display
sliderValueSpan.textContent = `${inputSlider.value}x${inputSlider.value}`;
inputSlider.addEventListener('input', () => {
    currentSize = inputSlider.value;
    sliderValueSpan.textContent = `${currentSize}x${currentSize}`;
    debouncedGenerateQRCode(); // Debounced for performance
});

// Real-time generation as user types
qrText.addEventListener('input', () => {
    debouncedGenerateQRCode();
});

// Update colors
foregroundColorInput.addEventListener('input', () => {
    currentForegroundColor = foregroundColorInput.value;
    debouncedGenerateQRCode();
});
backgroundColorInput.addEventListener('input', () => {
    currentBackgroundColor = backgroundColorInput.value;
    debouncedGenerateQRCode();
});

// Error Correction Level selection
errorCorrectionOptions.addEventListener('click', (e) => {
    if (e.target.classList.contains('ec-option')) {
        // Remove active class from all, add to clicked
        document.querySelectorAll('.ec-option').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentErrorCorrection = e.target.dataset.level;
        debouncedGenerateQRCode();
    }
});

// Explicit generate button click
generateBtn.addEventListener('click', (e) => {
    e.preventDefault();
    generateQRCode();
});

// Download button click
downloadBtn.addEventListener('click', () => {
    if (qrCodeInstance) {
        let filename = filenameInput.value.trim();
        if (!filename) {
            filename = "QR_Code";
        }
        const format = downloadFormatSelect.value;
        
        // qrcode.js generates a canvas
        const canvas = qrContainer.querySelector('canvas');
        if (canvas) {
            const dataURL = canvas.toDataURL(`image/${format}`);
            const a = document.createElement('a');
            a.href = dataURL;
            a.download = `${filename}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } else {
            alert("No QR Code to download!");
        }
    } else {
        alert("Generate a QR Code first!");
    }
});

// --- QR Code Generation Logic ---
let debounceTimer;
function debouncedGenerateQRCode() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(generateQRCode, 300); // 300ms debounce
}

function generateQRCode() {
    const text = qrText.value.trim();

    qrContainer.innerHTML = ''; // Clear previous QR or placeholder
    inputError.textContent = ''; // Clear previous errors
    qrContainer.classList.remove('generating');

    if (!text) {
        inputError.textContent = "Please enter text or a URL.";
        qrContainer.innerHTML = '<p class="placeholder-text">Your QR Code will appear here.</p>';
        qrCodeInstance = null;
        return;
    }

    // Add a temporary class for generating animation feedback
    qrContainer.classList.add('generating');
    
    // Destroy previous instance if it exists
    if (qrCodeInstance) {
        qrCodeInstance = null; // qrcode.js doesn't have a direct 'destroy' method
    }

    // Create new QR Code instance
    qrCodeInstance = new QRCode(qrContainer, {
        text: text,
        width: currentSize,
        height: currentSize,
        colorDark: currentForegroundColor,
        colorLight: currentBackgroundColor,
        correctLevel: QRCode.CorrectLevel[currentErrorCorrection] // Use selected error correction
    });

    // Remove generating class after a short delay to show animation
    setTimeout(() => {
        qrContainer.classList.remove('generating');
        // Ensure placeholder is removed even if there's a delay.
        const placeholder = qrContainer.querySelector('.placeholder-text');
        if (placeholder) placeholder.remove();
    }, 500); // A bit longer than debounce to ensure animation plays
}

// --- Initial Generation on Load ---
document.addEventListener('DOMContentLoaded', () => {
    // Generate an initial QR code for a default value
    qrText.value = "https://example.com";
    filenameInput.value = "example_QR";
    generateQRCode();
});