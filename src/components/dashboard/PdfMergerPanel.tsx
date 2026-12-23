'use client';

import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';

interface QueuedPdfFile {
  id: string;
  name: string;
  sizeBytes: number;
  pageCount: number;
  bytes: ArrayBuffer;
}

interface PdfMergerPanelProps {
  onBanner: (banner: { type: 'ok' | 'error'; text: string } | null) => void;
}

let pdfQueueCounter = 0;
function nextQueueId(): string {
  pdfQueueCounter += 1;
  return `pdf-${pdfQueueCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PdfMergerPanel({ onBanner }: PdfMergerPanelProps) {
  const [files, setFiles] = useState<QueuedPdfFile[]>([]);
  const [outputName, setOutputName] = useState('merged-document');
  const [dragOverZone, setDragOverZone] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0);

  const handleAddFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const pdfCandidates = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfCandidates.length === 0) {
      onBanner({ type: 'error', text: 'Please select valid .pdf files.' });
      return;
    }

    setBusy(true);
    onBanner(null);
    const loaded: QueuedPdfFile[] = [];
    const failed: string[] = [];

    try {
      for (const file of pdfCandidates) {
        try {
          const bytes = await file.arrayBuffer();
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          loaded.push({
            id: nextQueueId(),
            name: file.name,
            sizeBytes: file.size,
            pageCount: doc.getPageCount(),
            bytes,
          });
        } catch {
          failed.push(file.name);
        }
      }

      if (loaded.length > 0) {
        setFiles((prev) => [...prev, ...loaded]);
      }

      if (failed.length > 0) {
        onBanner({
          type: 'error',
          text: `Could not read ${failed.length} file(s): ${failed.join(', ')}`,
        });
      } else if (loaded.length > 0) {
        onBanner({
          type: 'ok',
          text: `Added ${loaded.length} PDF${loaded.length > 1 ? 's' : ''} to the merge queue.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= files.length || fromIdx === toIdx) return;
    setFiles((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleMergeAndDownload = async () => {
    if (files.length < 2) {
      onBanner({ type: 'error', text: 'Upload at least 2 PDF files to merge.' });
      return;
    }

    setBusy(true);
    onBanner(null);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const item of files) {
        const srcDoc = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
        const pageIndices = srcDoc.getPageIndices();
        const copiedPages = await mergedPdf.copyPages(srcDoc, pageIndices);
        copiedPages.forEach((p) => mergedPdf.addPage(p));
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const safeName =
        (outputName.trim().replace(/\.pdf$/i, '') || 'merged-document') + '.pdf';

      const a = document.createElement('a');
      a.href = url;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      onBanner({
        type: 'ok',
        text: `Merged ${files.length} PDFs (${mergedPdf.getPageCount()} pages) into ${safeName}.`,
      });
    } catch (err) {
      onBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to merge PDF files.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="paper-card" style={{ position: 'relative' }}>
      {busy && (
        <div className="kb-sync-overlay" role="status" aria-live="polite" aria-label="Processing PDFs">
          <div className="kb-spinner" />
        </div>
      )}

      <div className="card-band">
        <div>
          <span className="micro-label">WORK · MERGE PDF STUDIO</span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            Merge PDFs ({files.length} {files.length === 1 ? 'file' : 'files'}
            {totalPages > 0 ? ` · ${totalPages} ${totalPages === 1 ? 'page' : 'pages'}` : ''})
          </strong>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {files.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFiles([])}
            >
              Clear All
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => inputRef.current?.click()}
          >
            + Add PDFs
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={files.length < 2 || busy}
            onClick={() => void handleMergeAndDownload()}
          >
            Merge &amp; Download PDF
          </button>
        </div>
      </div>

      <div className="card-body">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => {
            void handleAddFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {/* Dropzone */}
        <button
          type="button"
          className={`mag-dropzone pdfm-dropzone ${dragOverZone ? 'is-dragover' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverZone(true);
          }}
          onDragLeave={() => setDragOverZone(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverZone(false);
            void handleAddFiles(e.dataTransfer.files);
          }}
        >
          <strong>+ Upload PDF files to merge</strong>
          <span>
            Click to browse or drag &amp; drop multiple PDFs here — files merge 100% privately in your browser.
          </span>
        </button>

        {/* Output Filename Row */}
        {files.length > 0 && (
          <div className="pdfm-meta-bar">
            <label className="saas-field" style={{ maxWidth: '340px' }}>
              <span className="micro-label">MERGED OUTPUT FILENAME</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="text"
                  className="saas-input"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  placeholder="merged-document"
                />
                <span className="saas-muted" style={{ fontWeight: 600, fontSize: '13px' }}>
                  .pdf
                </span>
              </div>
            </label>
            <p className="saas-muted" style={{ margin: 0, fontSize: '12.5px' }}>
              Drag rows or use the arrow buttons to set the exact page order before merging.
            </p>
          </div>
        )}

        {/* Ordered PDF Sequence List */}
        {files.length === 0 ? (
          <p className="saas-muted" style={{ marginTop: '14px', marginBottom: 0 }}>
            No PDFs queued yet. Upload two or more PDFs (for example, documents downloaded from{' '}
            <strong>PDF Creator</strong>) to arrange their order and combine them into one file.
          </p>
        ) : (
          <div className="pdfm-list" role="list" aria-label="PDF merge order">
            {files.map((item, idx) => (
              <div
                key={item.id}
                role="listitem"
                draggable
                className={`pdfm-row ${draggedIdx === idx ? 'is-dragging' : ''} ${
                  dropIdx === idx ? 'is-drop-target' : ''
                }`}
                onDragStart={(e) => {
                  setDraggedIdx(idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dropIdx !== idx) setDropIdx(idx);
                }}
                onDragLeave={() => {
                  if (dropIdx === idx) setDropIdx(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedIdx !== null && draggedIdx !== idx) {
                    moveItem(draggedIdx, idx);
                  }
                  setDraggedIdx(null);
                  setDropIdx(null);
                }}
                onDragEnd={() => {
                  setDraggedIdx(null);
                  setDropIdx(null);
                }}
              >
                <div className="pdfm-row-left">
                  <span className="pdfm-drag-handle" aria-hidden="true" title="Drag to reorder">
                    ⋮⋮
                  </span>
                  <span className="pdfm-order-badge">{idx + 1}</span>
                  <div className="pdfm-file-info">
                    <strong className="pdfm-file-name" title={item.name}>
                      {item.name}
                    </strong>
                    <span className="saas-muted" style={{ fontSize: '12px' }}>
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatFileSize(item.sizeBytes)}
                    </span>
                  </div>
                </div>

                <div className="saas-actions-cell">
                  <button
                    type="button"
                    className="saas-icon-btn"
                    title="Move up"
                    aria-label={`Move ${item.name} up`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="18 15 12 9 6 15" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="saas-icon-btn"
                    title="Move down"
                    aria-label={`Move ${item.name} down`}
                    disabled={idx === files.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="saas-icon-btn is-danger"
                    title="Remove PDF"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.id)}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
