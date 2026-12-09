import React from 'react';

export default function ProfileSidebar({ activeTab, setActiveTab, setSelectedOrder, setPage, handleLogout }) {
  const tabs = [
    { id: 'orders', label: 'My Orders' },
    { id: 'track', label: 'Track Order' },
    { id: 'account', label: 'Account Settings' },
  ];

  return (
    <aside className="w-full md:w-[250px] shrink-0 flex flex-col gap-4">
      <div className="rounded-2xl bg-paper border border-ink/10 p-4 flex flex-col gap-1.5">
        <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold px-2 py-1">
          Navigation
        </span>

        <nav className="flex flex-col gap-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedOrder(null);
                  if (tab.id === 'orders') setPage(1);
                }}
                className={`w-full h-11 px-4 rounded-xl text-left text-[13px] font-semibold transition-colors flex items-center justify-between cursor-pointer ${
                  isActive
                    ? 'bg-ink text-bone'
                    : 'bg-transparent text-ink-muted hover:bg-stone hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span className={isActive ? 'text-bone' : 'text-transparent'}>→</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl bg-paper border border-ink/10 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full h-11 px-4 rounded-[54px] border border-ink/20 hover:bg-ink text-ink hover:text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors flex items-center justify-between cursor-pointer"
        >
          <span>Log Out</span>
          <span>→</span>
        </button>
      </div>
    </aside>
  );
}
