import React from "react";

const nav = [
  { label: 'Members' },
  { label: 'Groups' },
  { label: 'Team profile' },
  { label: 'Team access' },
  { label: 'Team resources', isSection: true },
  { label: 'Partnerships' },
  { label: 'BYOK Encryption' },
  { label: 'Secret Scanner' },
  { label: 'Runners' },
  { label: 'Custom domains' },
  { label: 'Installed apps' },
  { label: 'Authentication' },
  { label: 'Roles and permissions' },
  { label: 'Product access' },
  { label: 'Invite links' },
  { label: 'Enterprise application' },
  { label: 'Private API Network' },
  { label: 'Guided Auth' },
];

export default function SettingsSidebar() {
  const active = 'Team resources';
  return (
    <aside className="as-sidebar" aria-label="Settings navigation">
      <div className="as-team">
        <div className="as-team-avatar">S</div>
        <div className="as-team-meta">
          <div className="as-team-name">StratoSurf</div>
          <a href="#" className="as-team-link">View publisher profile</a>
        </div>
      </div>

      <ul className="as-nav">
        {nav.map(item => (
          <li
            key={item.label}
            className={[
              'as-nav-item',
              item.isSection ? 'as-nav-section' : '',
              item.label === active ? 'is-active' : '',
            ].join(' ')}
          >
            <a href="#">{item.label}</a>
          </li>
        ))}
      </ul>
    </aside>
  );
}


