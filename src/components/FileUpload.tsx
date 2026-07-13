"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, FileText, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface FileUploadProps {
    onUploadComplete: (files: Array<{ url: string; name: string; size: number; type: string }>) => void;
    value?: Array<{ url: string; name: string; size: number; type: string }>;
}

export default function FileUpload({ onUploadComplete, value = [] }: FileUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        setIsUploading(true);
        setProgress(0);

        const newFiles: any[] = [];

        for (let i = 0; i < acceptedFiles.length; i++) {
            const file = acceptedFiles[i];
            const formData = new FormData();
            formData.append("file", file);

            try {
                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Gagal upload");
                }

                const data = await response.json();
                newFiles.push(data);

                // Update progress based on files count
                setProgress(((i + 1) / acceptedFiles.length) * 100);
            } catch (error: any) {
                toast.error(`Gagal mengunggah ${file.name}: ${error.message}`);
            }
        }

        onUploadComplete([...value, ...newFiles]);
        setIsUploading(false);
        setProgress(0);
    }, [onUploadComplete, value]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "image/*": [".jpeg", ".jpg", ".png"],
            "application/pdf": [".pdf"],
        },
        maxFiles: 3,
        maxSize: 5 * 1024 * 1024,
    });

    const removeFile = (index: number) => {
        const updated = [...value];
        updated.splice(index, 1);
        onUploadComplete(updated);
    };

    return (
        <div className="space-y-4">
            <div
                {...getRootProps()}
                className={`
                    border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                    ${isDragActive ? "border-primary bg-primary/5 scale-[0.99]" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"}
                    ${isUploading ? "pointer-events-none opacity-60" : ""}
                `}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                        {isUploading ? (
                            <Loader2 className="h-6 w-6 text-primary animate-spin" />
                        ) : (
                            <Upload className="h-6 w-6 text-slate-400" />
                        )}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-700">
                            {isDragActive ? "Lepaskan file di sini" : "Klik atau seret file bukti ke sini"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-tighter font-extrabold">
                            JPG, PNG, PDF (Maks. 5MB per file)
                        </p>
                    </div>
                </div>
            </div>

            {isUploading && (
                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                        <span>Sedang mengunggah...</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-1" />
                </div>
            )}

            {value.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {value.map((file, idx) => (
                        <div key={idx} className="relative group p-3 bg-white border rounded-lg flex items-center gap-3 shadow-sm hover:shadow transition-all animate-in fade-in zoom-in duration-200">
                            <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
                                {file.type.startsWith("image") ? (
                                    <ImageIcon className="h-5 w-5 text-blue-500" />
                                ) : (
                                    <FileText className="h-5 w-5 text-red-500" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-700 truncate">{file.name}</p>
                                <p className="text-[10px] text-slate-400 uppercase font-black">
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                onClick={() => removeFile(idx)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
