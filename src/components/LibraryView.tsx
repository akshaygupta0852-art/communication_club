import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import type { PdfResource } from '../types';

interface LibraryViewProps {
  pdfs: PdfResource[];
  onRefresh: () => void;
}

export function LibraryView({ pdfs, onRefresh }: LibraryViewProps) {
  const categories = ['All', ...Array.from(new Set(pdfs.map((p) => p.category)))];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visible =
    selectedCategory === 'All'
      ? pdfs
      : pdfs.filter((p) => p.category === selectedCategory);

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 space-y-10">
      <header className="space-y-3 max-w-2xl">
        <p className="text-xs text-[#5C564E]">Study Archive · Printable Workbooks</p>
        <h1 className="font-display text-4xl font-medium text-[#1A1816]">
          Grammar &amp; Practice PDF Library
        </h1>
        <p className="text-base text-[#5C564E] leading-relaxed">
          Download structured concept guides and progressive Easy-to-Hard practice sheets covering
          articles, tenses, subject–verb agreement, and active/passive voice.
        </p>
      </header>

      {/* Interactive category filter controls */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] rounded-md w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === cat
                ? 'bg-white text-[#1A1816] shadow-xs'
                : 'text-[#5C564E] hover:text-[#1A1816]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-[#5C564E] py-10">No PDFs found in this category.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((pdf) => (
            <article
              key={pdf.id}
              className="bg-white border border-[#E5E0D8] rounded-lg p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-[#5C564E]">
                    {pdf.category} · {pdf.difficulty}
                  </p>
                  <FileText className="w-5 h-5 text-[#1B3B6F] shrink-0" aria-hidden="true" />
                </div>
                <h2 className="font-display text-xl font-medium text-[#1A1816] leading-snug">
                  {pdf.title}
                </h2>
                <p className="text-sm text-[#5C564E] leading-relaxed">
                  {pdf.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E0D8] flex items-center justify-between gap-3">
                <span className="text-xs font-mono-nums text-[#5C564E]">
                  {pdf.downloadCount} downloads · PDF
                </span>
                <a
                  href={`/api/pdfs/${pdf.id}/download`}
                  onClick={() => {
                    window.setTimeout(onRefresh, 600);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
