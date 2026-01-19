'use client';

import React from 'react';
import { FileVideo, FileAudio, CheckCircle2, Download, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FileItem {
    filename: string;
    status: 'uploaded' | 'converted' | 'converting' | 'error';
    downloadUrl?: string;
    originalName?: string;
}

interface FileListProps {
    files: FileItem[];
    onConvert: (filename: string, format: string) => void;
    onDownload: (filename: string) => void;
}

const SUPPORTED_FORMATS = ['mp4', 'mkv', 'avi', 'mp3', 'wav', 'aac'];

export function FileList({ files, onConvert, onDownload }: FileListProps) {
    if (files.length === 0) return null;

    return (
        <div className="w-full space-y-4">
            <h3 className="text-xl font-semibold px-1">Your Files</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {files.map((file, idx) => (
                    <FileCard
                        key={`${file.filename}-${idx}`}
                        file={file}
                        onConvert={onConvert}
                        onDownload={onDownload}
                    />
                ))}
            </div>
        </div>
    );
}

function FileCard({ file, onConvert, onDownload }: { file: FileItem, onConvert: (f: string, t: string) => void, onDownload: (f: string) => void }) {
    const isConverted = file.status === 'converted';
    const isConverting = file.status === 'converting';
    const [selectedFormat, setSelectedFormat] = React.useState<string>("");

    return (
        <div className="group relative bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <div className="p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className={cn("p-2 rounded-lg", isConverted ? "bg-green-100 dark:bg-green-900/30 text-green-600" : "bg-blue-100 dark:bg-blue-900/30 text-blue-600")}>
                            {file.filename.endsWith('mp3') || file.filename.endsWith('wav') ? <FileAudio size={20} /> : <FileVideo size={20} />}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="font-medium truncate text-sm" title={file.filename}>{file.filename}</span>
                            <span className="text-xs text-muted-foreground capitalize">{file.status}</span>
                        </div>
                    </div>
                    {isConverted && <CheckCircle2 size={18} className="text-green-500" />}
                </div>

                <div className="flex items-center gap-2 pt-2">
                    {!isConverted && !isConverting && (
                        <div className="flex-1 flex gap-2">
                            <select
                                className="flex-1 text-xs bg-muted rounded-md px-2 py-1.5 border-none outline-none focus:ring-1 focus:ring-primary cursor-pointer hover:bg-muted/80 transition-colors"
                                onChange={(e) => setSelectedFormat(e.target.value)}
                                value={selectedFormat}
                            >
                                <option value="" disabled>Select Format</option>
                                {SUPPORTED_FORMATS.map(fmt => (
                                    <option key={fmt} value={fmt}>{fmt.toUpperCase()}</option>
                                ))}
                            </select>
                            {selectedFormat && (
                                <button
                                    onClick={() => onConvert(file.filename, selectedFormat)}
                                    className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md font-medium shadow-sm hover:bg-primary/90 transition-colors"
                                >
                                    Convert
                                </button>
                            )}
                        </div>
                    )}
                    {isConverting && (
                        <div className="flex-1 flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-1.5">
                            <RefreshCw size={12} className="animate-spin" /> Converting...
                        </div>
                    )}
                    {isConverted && (
                        <button
                            onClick={() => onDownload(file.filename)}
                            className="flex-1 flex items-center justify-center gap-2 text-xs bg-primary text-primary-foreground hover:bg-primary/90 py-1.5 rounded-md transition-colors font-medium shadow-sm active:scale-95 transform"
                        >
                            <Download size={12} /> Download
                        </button>
                    )}
                </div>
            </div>
            {/* Progress bar could go here */}
            {isConverting && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20"><div className="h-full bg-primary animate-pulse w-full"></div></div>}
        </div>
    );
}
