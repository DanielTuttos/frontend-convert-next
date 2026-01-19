'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { UploadZone } from '@/components/UploadZone';
import { FileList, FileItem } from '@/components/FileList';
import { Actions } from '@/components/Actions';
import { createSession, uploadFile, getFiles, convertFile, convertBatch, api } from '@/lib/api';
import { Loader2, Wand2 } from 'lucide-react';

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Session
  useEffect(() => {
    const init = async () => {
      let sid = localStorage.getItem('session_id');
      if (!sid) {
        try {
          sid = await createSession();
          if (sid) localStorage.setItem('session_id', sid);
        } catch (e) {
          console.error("Failed to create session", e);
        }
      } else {
        // Verify session is valid (optional, but good practice)
        try {
          await getFiles(sid);
        } catch {
          // If 404/400, create new
          const newSid = await createSession();
          localStorage.setItem('session_id', newSid);
          sid = newSid;
        }
      }
      setSessionId(sid);
      setIsLoading(false);
    };
    init();
  }, []);

  // Poll for updates
  useEffect(() => {
    if (!sessionId) return;

    const fetchFiles = async () => {
      try {
        const data = await getFiles(sessionId);
        // Transform API data to FileItem
        // API returns { uploaded: [...], converted: [...] }
        const uploadedItems: FileItem[] = data.uploaded.map((f: string) => ({
          filename: f,
          status: 'uploaded'
        }));

        // We need to merge status. If a file is in converted, it's converted.
        // If it's in uploaded but not converted, it's uploaded.
        // If we are locally tracking "converting", we might want to preserve that until confirmed.

        // Simpler approach: Map all items.
        // Identify converted files
        // Identify converted files
        const convertedSet = new Set(data.converted);

        const mergedItems: FileItem[] = uploadedItems.map(item => {
          // Check if there is a corresponding converted file (naive check by name stem?)
          // The API doesn't link them explicitly, but we know the naming convention (stem + ext).
          // Actually, we want to list ALL files. 

          // Let's list source files and show their status.
          // But if we convert file.mp4 to file.mp3, we have both?
          // The prompt says "show the files that were converted".

          // Let's just track "Source Files" and if they have a converted counterpart.
          // OR list separate output files.

          // Current Backend `get_session_files` returns { uploaded: [], converted: [] }
          // Let's display "Source Files" and "Converted Files" or a unified list?
          // Unified list is cleaner.

          // Let's stick to the FileList component design which shows items.
          // Maybe just list everything?

          return item;
        });

        // Actually, let's create a derived list where if we see a converted file, we add it or mark the source?
        // Let's just list everything.

        const allFiles: FileItem[] = [
          ...data.uploaded.map((f: string) => ({ filename: f, status: 'uploaded' as const })),
          ...data.converted.map((f: string) => ({ filename: f, status: 'converted' as const }))
        ];

        // Deduplicate? No, names are unique in folders.
        setFiles(prev => {
          // Preserve "converting" status if not yet converted
          return allFiles.map(f => {
            const prevFile = prev.find(p => p.filename === f.filename);
            if (prevFile && prevFile.status === 'converting' && f.status !== 'converted') {
              return prevFile;
            }
            return f as FileItem;
          });
        });

      } catch (e) {
        console.error("Polling error", e);
      }
    };

    fetchFiles();
    const interval = setInterval(fetchFiles, 3000); // 3s polling
    return () => clearInterval(interval);
  }, [sessionId]);

  const handleUpload = async (uploadedFiles: File[]) => {
    if (!sessionId) return;
    setIsUploading(true);
    try {
      await Promise.all(uploadedFiles.map(f => uploadFile(sessionId, f, (p) => console.log(p))));
      // Immediate refresh
      const data = await getFiles(sessionId);
      // Logic handled by Polling mainly, but let's force update
    } catch (e) {
      alert("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleConvert = async (filename: string, targetFormat: string) => {
    if (!sessionId) return;

    // Optimistic update
    setFiles(prev => prev.map(f => f.filename === filename ? { ...f, status: 'converting' } : f));

    try {
      await convertFile(sessionId, filename, targetFormat);
    } catch (e) {
      alert("Conversion failed");
      // Revert
      setFiles(prev => prev.map(f => f.filename === filename ? { ...f, status: 'error' } : f));
    }
  };

  const handleBatchConvert = async (targetFormat: string) => {
    if (!sessionId) return;
    // Mark all uploaded as converting
    setFiles(prev => prev.map(f => f.status === 'uploaded' ? { ...f, status: 'converting' } : f));

    try {
      await convertBatch(sessionId, targetFormat);
    } catch (e) {
      alert("Batch conversion failed");
    }
  };

  const handleDownload = (filename: string) => {
    if (!sessionId) return;
    // Trigger download
    const url = `http://localhost:8000/download/${filename}`; // Direct link

    // Use hidden link trick or window.open
    const a = document.createElement('a');
    a.href = url;
    a.download = filename; // This might not work cross-origin without proper headers, but usually does for simple GET
    // For api with headers, we might need to fetch blob.

    // Since our API requires header X-Session-ID for download...
    // Direct link won't work in browser address bar (cannot set headers).
    // We must fetch as blob and save.

    downloadWithAuth(filename);
  };

  const handleDownloadAll = () => {
    if (!sessionId) return;
    downloadWithAuthUrl('/download-all', 'converted_files.zip');
  };

  const downloadWithAuth = async (filename: string) => {
    if (!sessionId) return;
    try {
      const response = await api.get(`/download/${filename}`, {
        headers: { 'X-Session-ID': sessionId },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error("Download failed", e);
    }
  };

  const downloadWithAuthUrl = async (endpoint: string, filename: string) => {
    if (!sessionId) return;
    try {
      const response = await api.get(endpoint, {
        headers: { 'X-Session-ID': sessionId },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error("Download failed", e);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  const uploadedFiles = files.filter(f => f.status !== 'converted');
  // Wait, if we convert video.mp4 -> video.mp3, we have both. Both should be shown?
  // Yes, show everything.

  const hasConverted = files.some(f => f.status === 'converted');

  return (
    <main className="min-h-screen bg-background p-4 md:p-8 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <header className="flex items-center gap-3 pb-6 border-b">
          <div className="p-3 bg-primary/10 rounded-xl">
            <Wand2 className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Media Converter</h1>
            <p className="text-muted-foreground">Transform your video and audio files instantly</p>
          </div>
        </header>

        {/* Upload */}
        <section>
          <UploadZone onUpload={handleUpload} isUploading={isUploading} />
        </section>

        {/* Actions */}
        <section>
          <Actions
            hasFiles={files.length > 0}
            hasConverted={hasConverted}
            onConvertAll={handleBatchConvert}
            onDownloadAll={handleDownloadAll}
          />
        </section>

        {/* Files */}
        <section>
          <FileList
            files={files}
            onConvert={handleConvert}
            onDownload={handleDownload}
          />
        </section>

      </div>
    </main>
  );
}
