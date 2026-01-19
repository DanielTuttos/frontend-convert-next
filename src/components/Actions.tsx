'use client';

import React from 'react';
import { Download, Layers } from 'lucide-react';

interface ActionsProps {
    hasFiles: boolean;
    hasConverted: boolean;
    onConvertAll: (format: string) => void;
    onDownloadAll: () => void;
}

const SUPPORTED_FORMATS = ['mp4', 'mkv', 'avi', 'mp3', 'wav', 'aac'];

export function Actions({ hasFiles, hasConverted, onConvertAll, onDownloadAll }: ActionsProps) {
    if (!hasFiles) return null;

    return (
        <div className="flex flex-wrap items-center gap-3 p-4 bg-muted/30 rounded-xl border">
            <div className="flex items-center gap-2">
                <Layers size={18} className="text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground mr-2">Batch Actions:</span>
            </div>

            <select
                className="text-sm bg-background border rounded-md px-3 py-2 cursor-pointer hover:border-primary/50 focus:ring-1 focus:ring-primary outline-none transition-all"
                onChange={(e) => {
                    // Adding this temporarily, logic needs to be fully replaced to be consistent
                    if (e.target.value) {
                        onConvertAll(e.target.value);
                        e.target.value = "";
                    }
                }}
                defaultValue=""
            >
                <option value="" disabled>Batch Convert To...</option>
                {SUPPORTED_FORMATS.map(fmt => (
                    <option key={fmt} value={fmt}>{fmt.toUpperCase()}</option>
                ))}
            </select>

            {hasConverted && (
                <button
                    onClick={onDownloadAll}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-md text-sm font-medium transition-colors ml-auto"
                >
                    <Download size={16} /> Download All (ZIP)
                </button>
            )}
        </div>
    );
}
