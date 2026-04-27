let currentMode = 'general';
let currentTab = 'upload';
let stream = null;
let selectedFile = null;

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const imagePreview = document.getElementById('image-preview');
const previewContainer = document.getElementById('preview-container');
const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('snapshot-canvas');
const captureBtn = document.getElementById('capture-btn');

const emptyResults = document.getElementById('empty-results');
const loadingSpinner = document.getElementById('loading-spinner');
const resultsGeneral = document.getElementById('results-general');
const resultsDefect = document.getElementById('results-defect');
const predictionList = document.getElementById('prediction-list');

// Defect nodes
const defectBanner = document.getElementById('defect-banner');
const defectStatusIcon = document.getElementById('defect-status-icon');
const defectStatusTxt = document.getElementById('defect-status-txt');
const defectConfidence = document.getElementById('defect-confidence');
const defectIssueTxt = document.getElementById('defect-issue-txt');
const defectActionTxt = document.getElementById('defect-action-txt');

// Mode Switcher
function switchMode(mode) {
    currentMode = mode;
    document.getElementById('mode-general').classList.toggle('active', mode === 'general');
    document.getElementById('mode-defect').classList.toggle('active', mode === 'defect');
    
    // Reset prediction panels
    resultsGeneral.style.display = 'none';
    resultsDefect.style.display = 'none';
    emptyResults.style.display = 'flex';
    
    // Re-run prediction if file exists
    if (selectedFile) {
        predictImage(selectedFile);
    }
}

// Tab Switcher (Upload / Webcam)
async function switchTab(tab) {
    currentTab = tab;
    document.getElementById('tab-upload').classList.toggle('active', tab === 'upload');
    document.getElementById('tab-webcam').classList.toggle('active', tab === 'webcam');
    
    document.getElementById('section-upload').classList.toggle('active', tab === 'upload');
    document.getElementById('section-webcam').classList.toggle('active', tab === 'webcam');

    if (tab === 'webcam') {
        await startWebcam();
    } else {
        stopWebcam();
    }
}

// Drag & Drop Listeners
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(name => {
    dropZone.addEventListener(name, (e) => e.preventDefault(), false);
});

dropZone.addEventListener('dragover', () => dropZone.classList.add('dragover'));
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file.');
        return;
    }
    selectedFile = file;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        previewContainer.style.display = 'block';
    };
    reader.readAsDataURL(file);

    predictImage(file);
}

function clearPreview() {
    selectedFile = null;
    fileInput.value = '';
    previewContainer.style.display = 'none';
    resultsGeneral.style.display = 'none';
    resultsDefect.style.display = 'none';
    emptyResults.style.display = 'flex';
}

// Webcam Logic
async function startWebcam() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } 
        });
        videoElement.srcObject = stream;
        captureBtn.disabled = false;
    } catch (err) {
        console.error("Webcam access error:", err);
        alert("Unable to access camera. Please allow permissions.");
    }
}

function stopWebcam() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    videoElement.srcObject = null;
    captureBtn.disabled = true;
}

captureBtn.addEventListener('click', () => {
    if (!stream) return;
    
    // Draw frame to canvas
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;
    const ctx = canvasElement.getContext('2d');
    ctx.drawImage(videoElement, 0, 0);

    // Convert to blob
    canvasElement.toBlob((blob) => {
        const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
        selectedFile = file;
        
        // Show in preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            previewContainer.style.display = 'block';
            // Switch to upload tab to focus on the static result
            switchTab('upload');
        };
        reader.readAsDataURL(file);

        predictImage(file);
    }, 'image/jpeg');
});

// Predict API Call
async function predictImage(file) {
    emptyResults.style.display = 'none';
    resultsGeneral.style.display = 'none';
    resultsDefect.style.display = 'none';
    loadingSpinner.style.display = 'block';

    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetch(`/predict?mode=${currentMode}`, {
            method: 'POST',
            body: formData
        });
        
        if (!res.ok) throw new Error('Prediction failed');
        const data = await res.json();
        
        loadingSpinner.style.display = 'none';
        
        if (currentMode === 'general') {
            renderGeneralResults(data.predictions);
        } else {
            renderDefectResults(data);
        }

    } catch (error) {
        loadingSpinner.style.display = 'none';
        emptyResults.style.display = 'flex';
        alert("Error connecting to server. Is the FastAPI backend running?");
    }
}

function renderGeneralResults(predictions) {
    predictionList.innerHTML = '';
    resultsGeneral.style.display = 'block';
    
    predictions.forEach(pred => {
        const percentage = (pred.confidence * 100).toFixed(1);
        const item = document.createElement('div');
        item.className = 'pred-item';
        item.innerHTML = `
            <div class="pred-header">
                <span class="pred-label">${pred.label.replace(/_/g, ' ')}</span>
                <span class="pred-percent">${percentage}%</span>
            </div>
            <div class="pred-bar-bg">
                <div class="pred-bar-fill" style="width: ${percentage}%"></div>
            </div>
        `;
        predictionList.appendChild(item);
    });
}

function renderDefectResults(data) {
    resultsDefect.style.display = 'block';
    
    defectBanner.className = `defect-result-banner ${data.status.toLowerCase()}`;
    defectStatusTxt.innerText = data.status;
    defectConfidence.innerText = `Confidence: ${(data.confidence * 100).toFixed(1)}%`;
    defectIssueTxt.innerText = data.defect_type;
    defectActionTxt.innerText = data.recommendation;

    if (data.status === 'PASS') {
        defectStatusIcon.className = 'fa-solid fa-circle-check';
    } else {
        defectStatusIcon.className = 'fa-solid fa-triangle-exclamation';
    }
}
