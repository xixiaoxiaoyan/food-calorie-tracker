'use client';

import { useAppStore } from '@/store';

const TABS = [
  { id: 'dashboard' as const, label: '概览', icon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="7" height="7" rx="1.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="14" y="3" width="7" height="7" rx="1.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="14" y="14" width="7" height="7" rx="1.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ), activeIcon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/>
      <rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/>
      <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  )},
  { id: 'meals' as const, label: '饮食', icon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  ), activeIcon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 5a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H6a1 1 0 110-2h5V6a1 1 0 011-1z"/>
    </svg>
  )},
  { id: 'plan' as const, label: '推荐', icon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
      <rect x="9" y="3" width="6" height="4" rx="1"/>
      <path d="M9 14l2 2 4-4"/>
    </svg>
  ), activeIcon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v1zm2 6.586l2.293-2.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-1.5-1.5a1 1 0 111.414-1.414L11 13.586z"/>
    </svg>
  )},
  { id: 'weight' as const, label: '体重', icon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10M12 20V4M6 20v-6"/>
    </svg>
  ), activeIcon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 20V10a1 1 0 10-2 0v10h2zM12 20V4a1 1 0 10-2 0v16h2zM6 20v-6a1 1 0 10-2 0v6h2z"/>
    </svg>
  )},
  { id: 'profile' as const, label: '我的', icon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4"/>
      <path d="M5 20a7 7 0 0114 0"/>
    </svg>
  ), activeIcon: (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="8" r="4"/>
      <path d="M5 20a7 7 0 0114 0"/>
    </svg>
  )},
];

export default function TabBar() {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom" style={{ background: 'var(--ios-tab-bar)', borderTop: '0.5px solid var(--ios-separator)' }}>
      <div className="max-w-lg mx-auto flex">
        {TABS.map(({ id, label, icon, activeIcon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="ios-press flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors"
            style={{ color: activeTab === id ? 'var(--ios-blue)' : 'var(--ios-gray)' }}
          >
            {activeTab === id ? activeIcon : icon}
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
