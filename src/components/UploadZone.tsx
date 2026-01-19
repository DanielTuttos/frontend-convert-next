'use client';

import React, { useCallback, useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
    onUpload: (files: File[]) => void;
    isUploading: boolean;
}

export function UploadZone({ onUpload, isUploading }: UploadZoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                onUpload(Array.from(e.dataTransfer.files));
            }
        },
        [onUpload]
    );

    const handleFileSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            if (e.target.files && e.target.files.length > 0) {
                onUpload(Array.from(e.target.files));
            }
        },
        [onUpload]
    );

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
                "relative flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out cursor-pointer overflow-hidden",
                isDragOver
                    ? "border-primary bg-primary/10 scale-[1.02]"
                    : "border-border bg-card hover:bg-muted/50",
                isUploading && "pointer-events-none opacity-50"
            )}
        >
            <input
                type="file"
                multiple
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isUploading}
            />

            <div className="flex flex-col items-center gap-4 text-center p-6">
                <div className={cn("p-4 rounded-full bg-muted transition-transform duration-300", isDragOver && "scale-110")}>
                    {isUploading ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : <UploadCloud className="w-8 h-8 text-primary" />}
                </div>
                <div className="space-y-1">
                    <p className="text-lg font-medium">
                        {isUploading ? "Uploading..." : "Drop files here or click to browse"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Supports Video & Audio up to 1GB
                    </p>
                </div>
            </div>
        </div>
    );
}
