let filesToUpload = [];
let uploadedFilesData = [];

function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    if (tabName === 'upload') {
        document.querySelector('.tabs .tab:first-child').classList.add('active');
        document.getElementById('upload-tab').classList.add('active');
    } else {
        document.querySelector('.tabs .tab:last-child').classList.add('active');
        document.getElementById('uploaded-tab').classList.add('active');
    }
}

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const fileList = document.getElementById('fileList');
const browseBtn = document.getElementById('browseBtn');

document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', function() {
        switchTab(this.getAttribute('data-tab'));
    });
});

browseBtn.addEventListener('click', () => {
    fileInput.click();
});

['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
        dropZone.classList.add('dragover');
    }, false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
        dropZone.classList.remove('dragover');
    }, false);
});

dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    handleFiles(files);
});

fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

function handleFiles(files) {
    [...files].forEach(file => {
        if (!filesToUpload.find(f => f.name === file.name)) {
            filesToUpload.push(file);
        }
    });
    displayFiles();
}

function displayFiles() {
    fileList.innerHTML = '';
    filesToUpload.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        const fileInfo = document.createElement('div');
        fileInfo.className = 'file-info';
        
        const fileName = document.createElement('span');
        fileName.className = 'file-name';
        fileName.textContent = file.name;
        
        const fileSize = document.createElement('span');
        fileSize.className = 'file-size';
        fileSize.textContent = formatFileSize(file.size);
        
        fileInfo.appendChild(fileName);
        fileInfo.appendChild(fileSize);
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', () => removeFile(index));
        
        fileItem.appendChild(fileInfo);
        fileItem.appendChild(removeBtn);
        fileList.appendChild(fileItem);
    });
}

function removeFile(index) {
    filesToUpload.splice(index, 1);
    displayFiles();
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Convert files to base64 and store in sessionStorage for parent to retrieve
const uploadBtn = document.getElementById('uploadBtn');

uploadBtn.addEventListener('click', async () => {
    if (filesToUpload.length === 0) {
        alert('No files to upload');
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Processing...';

    try {
        const filesData = [];
        
        for (const file of filesToUpload) {
            const base64 = await fileToBase64(file);
            filesData.push({
                name: file.name,
                type: file.type,
                size: file.size,
                data: base64
            });
        }

        // Store in sessionStorage for parent window to retrieve
        sessionStorage.setItem('pendingUploads', JSON.stringify(filesData));
        
        alert('Files ready! Close this modal to upload.');
        
    } catch (error) {
        console.error('Error processing files:', error);
        alert('Failed to process files');
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Upload Files';
    }
});

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}