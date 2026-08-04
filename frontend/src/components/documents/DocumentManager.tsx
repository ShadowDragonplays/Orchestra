import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Trash2, Folder, Layers, CheckCircle2 } from 'lucide-react';
import { documentService } from '../../services/documentService';
import type { Document } from '../../types';
import { toast } from 'sonner';

export const DocumentManager: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<Array<{ category: string; document_count: number }>>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [uploadCategory, setUploadCategory] = useState<string>('general');
  const [isUploading, setIsUploading] = useState(false);

  const fetchDocuments = async () => {
    try {
      const data = await documentService.listDocuments(selectedCategory === 'all' ? undefined : selectedCategory);
      setDocuments(data);
    } catch {
      toast.error('Failed to load knowledge base documents');
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await documentService.getCategories();
      setCategories(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchCategories();
  }, [selectedCategory]);

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    setIsUploading(true);
    try {
      await documentService.uploadDocuments(acceptedFiles, uploadCategory);
      toast.success(`Successfully uploaded and indexed ${acceptedFiles.length} document(s) into Qdrant!`);
      fetchDocuments();
      fetchCategories();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md', '.markdown'],
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
  });

  const handleDelete = async (id: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"? This will remove its vectors from Qdrant.`)) return;
    try {
      await documentService.deleteDocument(id);
      toast.success(`Deleted document "${fileName}"`);
      fetchDocuments();
      fetchCategories();
    } catch {
      toast.error('Failed to delete document');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 light:text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="h-6 w-6 text-brand-500" /> Knowledge Base Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload PDFs, DOCX files, Markdown, and TXT documents. Automatic extraction, sliding chunking, and Qdrant vector indexing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-400">Filter Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl bg-slate-900 light:bg-white border border-slate-800 light:border-slate-300 px-3 py-1.5 text-xs text-slate-200 light:text-slate-900 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category} ({c.document_count})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-brand-500 bg-brand-500/10'
                : 'border-slate-800 light:border-slate-300 bg-slate-900/60 light:bg-slate-50 hover:border-brand-500/50'
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-400 mb-3">
              <Upload className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-200 light:text-slate-900">
              {isDragActive ? 'Drop the files here...' : 'Drag & drop documents here, or click to browse'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports PDF, DOCX, TXT, Markdown, PNG, JPG (OCR ready). Max 10MB per file.
            </p>
            {isUploading && (
              <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-brand-400">
                <span className="h-2 w-2 rounded-full bg-brand-400 animate-ping" />
                Extracting, chunking & indexing vectors into Qdrant...
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-200 light:text-slate-900 flex items-center gap-1.5 mb-2">
              <Folder className="h-4 w-4 text-brand-400" /> Target Category
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Assign uploaded documents to a category for organized retrieval and filtering.
            </p>
            <input
              type="text"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value.toLowerCase())}
              placeholder="e.g. general, technical, billing"
              className="w-full rounded-xl bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 px-3 py-2 text-xs text-slate-200 light:text-slate-900 focus:outline-none"
            />
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 light:border-slate-200 text-xs text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0" />
            <span>Automatic versioning enabled for duplicate filenames.</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 light:border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 light:text-slate-900 flex items-center gap-2">
            <Layers className="h-4 w-4 text-brand-400" /> Indexed Documents ({documents.length})
          </h3>
        </div>

        {documents.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No documents indexed yet. Drag and drop files above to populate the RAG knowledge base.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 light:bg-slate-100 text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">Filename</th>
                  <th className="px-6 py-3 font-semibold">Category</th>
                  <th className="px-6 py-3 font-semibold">Version</th>
                  <th className="px-6 py-3 font-semibold">Size</th>
                  <th className="px-6 py-3 font-semibold">Chunks</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Uploaded</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 light:divide-slate-200">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-800/30 light:hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-200 light:text-slate-900 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-brand-400 shrink-0" />
                      {doc.file_name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded bg-brand-500/20 text-brand-300 light:text-brand-800 px-2 py-0.5 font-medium text-[11px] capitalize">
                        {doc.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-400">v{doc.version}</td>
                    <td className="px-6 py-4 text-slate-400">{(doc.byte_size / 1024).toFixed(1)} KB</td>
                    <td className="px-6 py-4 font-semibold text-slate-300 light:text-slate-800">{doc.chunk_count} chunks</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded bg-green-500/10 text-green-400 px-2 py-0.5 text-[11px] font-medium border border-green-500/20">
                        <CheckCircle2 className="h-3 w-3" /> Indexed
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id, doc.file_name)}
                        className="p-1.5 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-slate-800"
                        title="Delete Document"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
