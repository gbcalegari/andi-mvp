'use client'

interface Tab {
  id: string
  label: string
  badge?: number
}

interface TabBarProps {
  tabs: Tab[]
  active: string
  onChange: (id: string) => void
}

export function TabBar({ tabs, active, onChange }: TabBarProps) {
  return (
    <div className="flex border-b border-gray-200 bg-white">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`relative px-5 py-3 text-sm font-medium transition-colors ${
            active === tab.id
              ? 'text-gray-900 border-b-2 border-gray-900 -mb-px'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {tab.label}
          {tab.badge != null && tab.badge > 0 && (
            <span className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
