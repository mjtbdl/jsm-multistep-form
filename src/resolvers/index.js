import Resolver from '@forge/resolver';
import api, { fetch } from '@forge/api';

const resolver = new Resolver();

let uploadedFiles = [];

resolver.define('uploadToAzure', async (req) => {
    const { fileName, fileType, fileData, fileSize } = req.payload;
    
    try {
        // Convert base64 back to buffer
        const buffer = Buffer.from(fileData, 'base64');
        
        // Call Azure Function
        const response = await fetch('', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/octet-stream',
                'x-file-name': fileName,
                'x-file-type': fileType
            },
            body: buffer
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Azure upload error:', error);
        return { success: false, error: error.message };
    }
});

resolver.define('storeUploadedFiles', (req) => {
    console.log('Storing files:', req.payload);
    uploadedFiles = req.payload.files || [];
    return { success: true };
});

resolver.define('getUploadedFiles', (req) => {
    console.log('Retrieving files:', uploadedFiles);
    const files = uploadedFiles;
    uploadedFiles = [];
    return { files };
});

export const handler = resolver.getDefinitions();