import React from "react";

export default function AppHeader() {
  return (
    <header className="app-header" role="banner">
      <button className="ah-icon" aria-label="Open menu">☰</button>
      <a className="ah-logo" href="/">Postman</a>

      <nav className="ah-bc" aria-label="Breadcrumb">
        <ol>
          <li><a href="/team">Team resources</a></li>
          <li aria-current="page">Workspaces</li>
        </ol>
      </nav>

      <div className="ah-search">
        <input placeholder="Search Postman" aria-label="Search Postman" />
      </div>

      <div className="ah-actions">
        <button className="ah-icon" aria-label="Notifications">•</button>
        <button className="ah-icon" aria-label="Settings">⚙︎</button>
        <button className="ah-user" aria-label="Account">👤 StratoSurf ▾</button>
      </div>
    </header>
  );
}


