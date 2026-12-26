"use client";

import { useRef, useState } from "react";
import { Check, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  MAX_RESUME_BYTES,
  MAX_RESUME_MB,
  formatFileSize,
} from "../constants";
import { useMyResumes } from "../resume-hook";
import type { UploadedResume } from "../resume-api";
import type { ResumeFile, UploadingFile } from "../types";

const ACCEPTED_EXTENSIONS = /\.(pdf|docx?)$/i;

export default function ResumeStep({
  resume,
  uploading,
  error,
  onFileSelected,
  onSelectSaved,
  onRemove,
  onError,
}: {
  resume: ResumeFile | null;
  uploading: UploadingFile | null;
  error: string | null;
  onFileSelected: (file: File) => void;
  onSelectSaved: (saved: UploadedResume) => void;
  onRemove: () => void;
  onError: (message: string | null) => void;
}) {
  const [mode, setMode] = useState<"upload" | "saved">("upload");
  const {
    data: savedResumes,
    isLoading: savedLoading,
    error: savedError,
  } = useMyResumes(mode === "saved");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function pickFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_EXTENSIONS.test(file.name)) {
      onError("Upload a PDF or DOCX file.");
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      onError(`File is too large. Maximum size is ${MAX_RESUME_MB} MB.`);
      return;
    }
    onError(null);
    onFileSelected(file);
  }

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[14px] font-semibold text-zinc-950">
          Attach your resume
        </h2>

        <div
          role="tablist"
          aria-label="Resume source"
          className="inline-flex rounded-md bg-zinc-100 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "upload"}
            onClick={() => setMode("upload")}
            className={cn(
              "rounded-[5px] px-3 py-1.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
              mode === "upload"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800",
            )}
          >
            Upload new
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "saved"}
            onClick={() => setMode("saved")}
            className={cn(
              "rounded-[5px] px-3 py-1.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
              mode === "saved"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800",
            )}
          >
            Use saved resume
          </button>
        </div>
      </div>

      {mode === "upload" ? (
        <div className="mt-4 space-y-3">
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              pickFile(event.dataTransfer.files?.[0]);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-md border border-zinc-200 px-6 py-8 text-center transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
              dragging
                ? "border-blue-400 bg-blue-50/50"
                : "bg-zinc-50/50 hover:bg-zinc-50",
            )}
          >
            <Upload className="size-4 text-zinc-400" />
            <p className="mt-2 text-[12px] text-zinc-700">
              Drag your resume here or{" "}
              <span className="font-medium text-blue-600 underline-offset-2 hover:underline">
                browse
              </span>
              .
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              PDF or DOCX, up to {MAX_RESUME_MB} MB.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-[11px] text-red-500">
              {error}
            </p>
          )}

          {resume && !uploading && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
                <p className="truncate text-[12px] font-medium text-zinc-900">
                  {resume.name}
                  <span className="font-normal text-zinc-500">
                    {" "}
                    · {formatFileSize(resume.size)}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-[11px] font-medium text-blue-600 outline-none hover:text-blue-700 focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={onRemove}
                  className="text-[11px] font-medium text-red-500 outline-none hover:text-red-600 focus-visible:ring-[3px] focus-visible:ring-red-500/20"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {uploading && (
            <div className="rounded-md border border-zinc-200 px-3 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-[12px] text-zinc-600">
                  Uploading {uploading.name}...
                </p>
                <span className="shrink-0 text-[11px] text-zinc-500">
                  {uploading.progress}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={uploading.progress}
                aria-label="Resume upload progress"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200"
              >
                <div
                  className="h-full rounded-full bg-blue-600 transition-[width] duration-100"
                  style={{ width: `${uploading.progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {savedLoading ? (
            <p className="text-[12px] text-zinc-500">Loading saved resumes...</p>
          ) : savedError ? (
            <p role="alert" className="text-[12px] text-red-500">
              Couldn&apos;t load your saved resumes. Please log in and try again.
            </p>
          ) : savedResumes && savedResumes.length > 0 ? (
            <ul className="space-y-2">
              {savedResumes.map((saved) => {
                const isSelected = resume?.id === saved.id;
                return (
                  <li key={saved.id}>
                    <button
                      type="button"
                      onClick={() => onSelectSaved(saved)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-blue-600/20",
                        isSelected
                          ? "border-blue-200 bg-blue-50/50"
                          : "border-zinc-200 hover:border-zinc-300",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded-full",
                            isSelected
                              ? "bg-green-100 text-green-600"
                              : "bg-zinc-100 text-zinc-400",
                          )}
                        >
                          <Check
                            className="size-2.5"
                            strokeWidth={3}
                            aria-hidden={!isSelected}
                          />
                        </span>
                        <span className="truncate text-[12px] font-medium text-zinc-900">
                          {saved.fileName}
                          <span className="font-normal text-zinc-500">
                            {" "}
                            · {formatFileSize(saved.sizeBytes)}
                          </span>
                          {saved.isDefault && (
                            <span className="font-normal text-zinc-400">
                              {" "}
                              · Default
                            </span>
                          )}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 text-[11px] font-medium",
                          isSelected ? "text-blue-600" : "text-zinc-400",
                        )}
                      >
                        {isSelected ? "Selected" : "Use"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-md border border-dashed border-zinc-200 px-4 py-8 text-center">
              <p className="text-[12px] text-zinc-600">
                No saved resumes yet.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setMode("upload")}
                className="mt-3 h-8 rounded-md border-zinc-300 text-[12px] font-medium text-zinc-700 shadow-none"
              >
                Upload a new resume
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
