import React from "react";
import AppHeader from "./AppHeader.tsx";
import SettingsSidebar from "./SettingsSidebar.tsx";

export default function AdminSettingsLayout({ title, subtitle, children }: { title?: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="as-shell">
      <AppHeader />
      <div className="as-body">
        <SettingsSidebar />
        <main className="as-main">
          {title && (
            <header className="as-page-header">
              <div className="as-breadcrumbs">Team resources / Workspaces</div>
              <h1 className="page-title">{title}</h1>
              {subtitle && <p className="page-desc">{subtitle}</p>}
            </header>
          )}
          <section className="as-content">
            {children}
          </section>
        </main>
      </div>
    </div>
  );
}


