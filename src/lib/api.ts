import axios from 'axios';

const API_URL = 'http://localhost:8000';

export const api = axios.create({
    baseURL: API_URL,
});

export const createSession = async () => {
    const res = await api.post('/session');
    return res.data.session_id;
};

export const uploadFile = async (sessionId: string, file: File, onProgress: (progress: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post('/upload', formData, {
        headers: {
            'X-Session-ID': sessionId,
            'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
            onProgress(percentCompleted);
        }
    });
    return res.data;
};

export const getFiles = async (sessionId: string) => {
    const res = await api.get('/files', {
        headers: { 'X-Session-ID': sessionId }
    });
    return res.data;
};

export const convertFile = async (sessionId: string, filename: string, targetFormat: string) => {
    const res = await api.post(`/convert/file?filename=${filename}&target_format=${targetFormat}`, {}, {
        headers: { 'X-Session-ID': sessionId }
    });
    return res.data;
};

export const convertBatch = async (sessionId: string, targetFormat: string) => {
    const res = await api.post(`/convert/batch?target_format=${targetFormat}`, {}, {
        headers: { 'X-Session-ID': sessionId }
    });
    return res.data;
};
