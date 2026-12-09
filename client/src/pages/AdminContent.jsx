import React, { useState, useEffect } from 'react';

export default function AdminContent() {
  const [contentList, setContentList] = useState([]);
  const [allowlist, setAllowlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedKey, setSelectedKey] = useState(null);
  const [draftValue, setDraftValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchContent = () => {
    setLoading(true);
    fetch('/api/admin/content')
      .then((r) => r.json())
      .then((data) => {
        setContentList(data.content || []);
        setAllowlist(data.allowlist || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const handleSelect = (key) => {
    setSelectedKey(key);
    const item = contentList.find((c) => c.key === key);
    if (item && item.draftValue) {
      setDraftValue(typeof item.draftValue === 'object' ? JSON.stringify(item.draftValue, null, 2) : item.draftValue);
    } else if (item && item.publishedValue) {
      setDraftValue(
        typeof item.publishedValue === 'object' ? JSON.stringify(item.publishedValue, null, 2) : item.publishedValue
      );
    } else {
      let defaultTemplate = {};
      if (key === 'shipping-info') {
        defaultTemplate = {
          title: 'Shipping Policy',
          content: 'We ship all orders within 2-3 business days. Tracking details will be provided via email.',
          isActive: true,
        };
      } else if (key === 'returns-info') {
        defaultTemplate = {
          title: 'Returns & Exchanges',
          content: 'Returns are accepted within 14 days of delivery for unwashed and unworn items with tags attached.',
          isActive: true,
        };
      } else if (key === 'size-guide') {
        defaultTemplate = {
          title: 'Size Guide',
          description: 'All our jerseys follow a standard athletic fit. We recommend sizing up for a looser streetwear fit.',
          isActive: true,
        };
      } else if (key === 'featured-products') {
        defaultTemplate = {
          heading: 'Trending Now',
          productSlugs: ['real-madrid-24-25-home', 'arsenal-24-25-away'],
          isActive: true,
        };
      } else {
        defaultTemplate = { title: key, description: 'Content section description', isActive: true };
      }
      setDraftValue(JSON.stringify(defaultTemplate, null, 2));
    }
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setError(null);
    try {
      let valToSend = draftValue;
      try {
        valToSend = JSON.parse(draftValue);
      } catch (e) {}

      const res = await fetch(`/api/admin/content/${encodeURIComponent(selectedKey)}/draft`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: valToSend }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      fetchContent();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!confirm(`Publish draft for '${selectedKey}' directly to the live storefront?`)) return;
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/content/${encodeURIComponent(selectedKey)}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      fetchContent();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVisibility = async (currentStatus) => {
    try {
      const parsed = JSON.parse(draftValue);
      parsed.isActive = !currentStatus;
      setDraftValue(JSON.stringify(parsed, null, 2));

      setIsSaving(true);
      const res = await fetch(`/api/admin/content/${encodeURIComponent(selectedKey)}/draft`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: parsed }),
      });
      if (res.ok) fetchContent();
    } catch (e) {
      alert('Could not toggle visibility: ' + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const currentItem = contentList.find((c) => c.key === selectedKey);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#000000]/10">
        <div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
            Storefront Copy &amp; Notices
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[#000000] leading-none mt-1">
            Content Management
          </h1>
        </div>
        <span className="text-[13px] text-[#525252] tabular-nums">
          Active Sections: <strong className="text-[#000000]">{allowlist.length}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Keys */}
        <div className="lg:col-span-5 rounded-2xl bg-[#ffffff] border border-[#000000]/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#000000]/10 bg-[#f4f4f2]">
            <input
              type="text"
              placeholder="Filter content keys..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 px-4 rounded-full bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
            />
          </div>

          <div className="divide-y divide-[#000000]/[0.08] max-h-[calc(100vh-280px)] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-[13px] text-[#525252]">Loading content keys…</div>
            ) : (
              allowlist
                .filter((k) => k.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((k) => {
                  const item = contentList.find((c) => c.key === k);
                  const hasDraft =
                    item && item.draftValue && JSON.stringify(item.draftValue) !== JSON.stringify(item.publishedValue);
                  const isSelected = selectedKey === k;
                  return (
                    <div
                      key={k}
                      onClick={() => handleSelect(k)}
                      className={`p-4 cursor-pointer transition-colors flex justify-between items-center ${
                        isSelected ? 'bg-[#000000] text-[#ffffff]' : 'bg-[#ffffff] hover:bg-[#f4f4f2] text-[#000000]'
                      }`}
                    >
                      <div>
                        <strong className="text-[13px] font-semibold block">{k}</strong>
                        <span className={`text-[11px] ${isSelected ? 'text-[#a3a3a3]' : 'text-[#737373]'}`}>
                          {item?.publishedValue ? 'Published on live site' : 'Unpublished template'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasDraft && (
                          <span className="px-2 py-0.5 rounded-full bg-[#fffbeb] text-[#92400e] text-[10px] font-semibold uppercase">
                            Draft
                          </span>
                        )}
                        <span className="text-xs">→</span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Right Editor */}
        <div className="lg:col-span-7">
          {selectedKey ? (
            <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#000000]/10">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
                    Content Editing
                  </span>
                  <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-[#000000] mt-0.5">
                    {selectedKey}
                  </h2>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSaveDraft}
                    className="h-10 px-4 rounded-[54px] border border-[#000000]/20 bg-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#000000] hover:bg-[#f4f4f2] transition-colors cursor-pointer"
                  >
                    {isSaving ? 'Saving…' : 'Save Draft'}
                  </button>
                  <button
                    type="button"
                    disabled={isSaving || !draftValue}
                    onClick={handlePublish}
                    className="h-10 px-5 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    Publish Live →
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-[#fef2f2] text-[#991b1b] text-[13px] border border-[#fecaca]">
                  {error}
                </div>
              )}

              {(() => {
                try {
                  const parsed = JSON.parse(draftValue);
                  if (typeof parsed === 'object' && parsed !== null) {
                    const isActive = parsed.isActive !== false;
                    return (
                      <div className="rounded-2xl border border-[#000000]/10 overflow-hidden">
                        <div className="p-4 bg-[#f4f4f2] border-b border-[#000000]/10 flex items-center justify-between gap-4">
                          <div>
                            <strong className="text-[13px] font-semibold text-[#000000] block">
                              Storefront Visibility
                            </strong>
                            <span className="text-[12px] text-[#525252]">
                              Control whether this section renders on the public storefront.
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleToggleVisibility(isActive)}
                            className={`h-8 px-3.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#000000] text-[#ffffff]'
                                : 'bg-[#ffffff] text-[#737373] border border-[#000000]/15'
                            }`}
                          >
                            {isActive ? '✓ Live' : 'Hidden'}
                          </button>
                        </div>

                        <div className="p-5 bg-[#ffffff] flex flex-col gap-4">
                          {Object.entries(parsed).map(([key, val]) => {
                            if (key === 'isActive') return null;
                            if (typeof val === 'string') {
                              return (
                                <label key={key} className="flex flex-col gap-1.5">
                                  <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#525252]">
                                    {key}
                                  </span>
                                  {val.length > 60 ? (
                                    <textarea
                                      className="p-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none leading-relaxed"
                                      rows={3}
                                      value={val}
                                      onChange={(e) => {
                                        const newParsed = { ...parsed, [key]: e.target.value };
                                        setDraftValue(JSON.stringify(newParsed, null, 2));
                                      }}
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      className="h-10 px-3.5 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[13px] focus:border-[#000000] focus:outline-none"
                                      value={val}
                                      onChange={(e) => {
                                        const newParsed = { ...parsed, [key]: e.target.value };
                                        setDraftValue(JSON.stringify(newParsed, null, 2));
                                      }}
                                    />
                                  )}
                                </label>
                              );
                            }
                            return null;
                          })}
                        </div>
                      </div>
                    );
                  }
                } catch (e) {}
                return null;
              })()}

              <details className="rounded-2xl border border-[#000000]/10 p-4 bg-[#f4f4f2]">
                <summary className="text-[12px] uppercase tracking-[0.1em] font-semibold text-[#000000] cursor-pointer">
                  Advanced: Raw JSON Configuration
                </summary>
                <textarea
                  className="w-full h-72 mt-3 p-3.5 rounded-xl font-mono text-[12px] bg-[#ffffff] border border-[#000000]/15 focus:border-[#000000] focus:outline-none"
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                />
              </details>

              {currentItem?.history?.length > 0 && (
                <div className="rounded-2xl border border-[#000000]/10 p-4 flex flex-col gap-2 bg-[#ffffff]">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#737373] font-semibold">
                    Revision History
                  </span>
                  <div className="text-[12px] text-[#525252] divide-y divide-[#000000]/[0.08]">
                    {currentItem.history
                      .slice()
                      .reverse()
                      .slice(0, 5)
                      .map((h, i) => (
                        <div key={i} className="py-2 flex justify-between">
                          <span className="tabular-nums">{new Date(h.timestamp).toLocaleString('en-IN')}</span>
                          <strong className="text-[#000000] uppercase">{h.action}</strong>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#ffffff] border border-[#000000]/10 p-16 text-center text-[13px] text-[#525252]">
              ← Select a section key from the left panel to edit storefront copy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
