import React, { useEffect, useRef, useState } from "react";
import AdminSettingsLayout from "./components/AdminSettingsLayout.tsx";
import { PreviewBar, ImageOverlay, usePreviewImage } from "./components/PreviewUI.tsx";

const messages = {
  title: "Workspace creation permissions",
  subtitle: "Manage how workspaces are created and shared in your organization.",
  sectionPeopleWhoCanCreate: "Workspace creation mode",
  optionAll: "Open",
  optionAllHelp: "All organization members can create workspaces, except partners and guests. Approvals may still apply for Partner or Public workspaces.",
  optionRoles: "Moderated",
  optionIT: "Restricted",
  descAll: "All members can create internal workspaces and share them across your organization, except partners and guests. Creating Partner or Public workspaces may require approval.",
  descRoles: "All members can create internal workspaces. Selected people can share workspaces across your organization; others need approval. Creating Partner or Public workspaces may require approval.",
  descIT: "Only selected people can create workspaces in Postman. Others must request them through your IT system. Creating Partner or Public workspaces may require additional approval.",
  labelRolesGroups: "People and groups",
  labelExceptionRoles: "People and groups",
  subtleRolesGroups: "Can create or approve workspaces across your organization.",
  subtleExceptionRoles: "Can create workspaces in Postman directly.",
  messagePlaceholder: "Hi all, We've disabled the creation of workspaces directly in Postman. To create one, submit a request through our IT portal.",
  previewLabel: "Workspace creation restricted",
  previewButton: "Show Preview",
  close: "Close",
  save: "Save Changes",
  cancel: "Cancel",
  validationRolesRequired: "Select at least one role or group.",
};
const t = (k) => messages[k] || k;
const track = (event, data) => console.log("telemetry", event, data);

const GovernanceLevels = {
  ALL_MEMBERS: "ALL_MEMBERS",
  SPECIFIC_ROLES: "SPECIFIC_ROLES",
  IT_REQUEST_ONLY: "IT_REQUEST_ONLY",
};

function TileRadio({ label, selected, onSelect, radioId, onKeyDown, tabIndex, radioRef }) {
  return (
    <button
      id={radioId}
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onClick={onSelect}
      ref={radioRef}
      className={`relative text-left w-full rounded-lg border p-4 transition hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-300 ${selected ? "border-neutral-300" : "border-neutral-200"}`}
    >
      <div className="flex items-center gap-3">
        <span className={`inline-block h-4 w-1 rounded-full ${selected ? "bg-orange-600" : "bg-neutral-300"}`} aria-hidden="true" />
        <div className="text-[15px] font-medium">{label}</div>
      </div>
    </button>
  );
}

export default function WorkspaceGovernanceSetting() {
  const allRoles = [
    { category: "Team", roles: ["Developer", "Community Manager", "API Network Manager", "Partner Manager", "API Governance Manager", "AI Reviewer"] },
    { category: "Admin", roles: ["Admin", "Billing", "Super Admin"] },
  ];

  const [governanceLevel, setGovernanceLevel] = useState(GovernanceLevels.ALL_MEMBERS);
  const [rolesOrGroups, setRolesOrGroups] = useState(["team-admins@example.com"]);
  const [itRequestMessage, setItRequestMessage] = useState(t("messagePlaceholder"));
  const [exceptionRoles, setExceptionRoles] = useState(["team-admins@example.com"]);

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const roleBoxRef = useRef(null);
  useEffect(() => {
    if (!showRoleMenu) return;
    const handleOutside = (e) => {
      if (roleBoxRef.current && !roleBoxRef.current.contains(e.target)) {
        setShowRoleMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showRoleMenu]);

  const [peopleInput, setPeopleInput] = useState("");
  const [showPeopleMenu, setShowPeopleMenu] = useState(false);
  const peopleBoxRef = useRef(null);
  useEffect(() => {
    if (!showPeopleMenu) return;
    const handleOutside = (e) => {
      if (peopleBoxRef.current && !peopleBoxRef.current.contains(e.target)) {
        setShowPeopleMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showPeopleMenu]);

  const peopleSuggestions = [
    "team-admins@example.com",
    "api-governance@example.com",
    "platform-leads@example.com",
  ];

  const [showPreview, setShowPreview] = useState(false);
  const [touched, setTouched] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewBtnRef = useRef(null);

  const radioRefs = [useRef(null), useRef(null), useRef(null)];
  const selectedIndex = [GovernanceLevels.ALL_MEMBERS, GovernanceLevels.SPECIFIC_ROLES, GovernanceLevels.IT_REQUEST_ONLY].indexOf(governanceLevel);
  const onRadioKeyDown = (e) => {
    const codes = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
    if (!codes.includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = (selectedIndex + dir + 3) % 3;
    const levels = [GovernanceLevels.ALL_MEMBERS, GovernanceLevels.SPECIFIC_ROLES, GovernanceLevels.IT_REQUEST_ONLY];
    setGovernanceLevel(levels[next]);
    track("governance_option_selected", { level: levels[next] });
    radioRefs[next].current?.focus();
  };

  const toggleRole = (role) => {
    setExceptionRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };
  const addPerson = () => {
    const v = peopleInput.trim();
    if (!v) return;
    if (!rolesOrGroups.includes(v)) setRolesOrGroups((p) => [...p, v]);
    setPeopleInput("");
    setShowPeopleMenu(false);
    setTouched(true);
  };
  const removePerson = (v) => {
    setRolesOrGroups((p) => p.filter((x) => x !== v));
    setTouched(true);
  };

  const rolesRequiredError =
    governanceLevel === GovernanceLevels.SPECIFIC_ROLES && touched && rolesOrGroups.length === 0
      ? t("validationRolesRequired")
      : "";
  const isInvalid = Boolean(rolesRequiredError);

  const initialConfig = {
    governanceLevel: GovernanceLevels.ALL_MEMBERS,
    rolesOrGroups: ["team-admins@example.com"],
    itRequestMessage: t("messagePlaceholder"),
    exceptionRoles: ["team-admins@example.com"],
  };
  const isDirty =
    governanceLevel !== initialConfig.governanceLevel ||
    JSON.stringify(rolesOrGroups) !== JSON.stringify(initialConfig.rolesOrGroups) ||
    itRequestMessage !== initialConfig.itRequestMessage ||
    JSON.stringify(exceptionRoles) !== JSON.stringify(initialConfig.exceptionRoles);

  const onSave = () => {
    setTouched(true);
    if (isInvalid) return;
    const cfg = {
      governanceLevel,
      reviewers: governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? rolesOrGroups : undefined,
      message: governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? itRequestMessage : undefined,
      exceptionRoles: governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? exceptionRoles : undefined,
    };
    track("governance_saved", {
      level: governanceLevel,
      rolesCount: rolesOrGroups.length,
      exceptionRolesCount: exceptionRoles.length,
    });
    console.log("WorkspaceGovernanceConfig", cfg);
    alert("Settings saved");
  };
  const onCancel = () => window.location.reload();

  const convertMarkdownLinks = (text) => {
    const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const withLinks = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer" class="text-blue-600 underline">$1</a>');
    // We intentionally skip auto-linking of bare URLs to avoid corrupting existing anchor markup.
    return withLinks.replace(/\n/g, "<br/>");
  };

  const ensurePortalLink = (text) => {
    if (!text) return "";
    if (/\[IT portal\]\(/.test(text)) return text;
    return text.replace(/IT portal/g, "[IT portal](https://example.com)");
  };

  // Preview bar mapping from existing governanceLevel to preview variants
  const previewGovernance =
    governanceLevel === GovernanceLevels.ALL_MEMBERS
      ? "off"
      : governanceLevel === GovernanceLevels.SPECIFIC_ROLES
      ? "limited"
      : "full";
  const previewImgSrc = usePreviewImage(previewGovernance);

  return (
    <AdminSettingsLayout title={t("title")} subtitle={t("subtitle")}>
      <div className="space-y-8 as-narrow">
        <main className="space-y-8">
          <section className="space-y-2">
            <label className="section-label">{t("sectionPeopleWhoCanCreate")}</label>

            <div role="radiogroup" aria-label="Workspace governance" className="card-row">
              <button
                type="button"
                role="radio"
                aria-checked={governanceLevel === GovernanceLevels.ALL_MEMBERS}
                className={`card ${governanceLevel === GovernanceLevels.ALL_MEMBERS ? 'selected' : ''}`}
                onClick={() => { setGovernanceLevel(GovernanceLevels.ALL_MEMBERS); track("governance_option_selected", { level: GovernanceLevels.ALL_MEMBERS }); }}
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.ALL_MEMBERS ? 0 : -1}
                id="gov-all"
                ref={radioRefs[0]}
              >
                <div className="card-label">{t("optionAll")}</div>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={governanceLevel === GovernanceLevels.SPECIFIC_ROLES}
                className={`card ${governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? 'selected' : ''}`}
                onClick={() => { setGovernanceLevel(GovernanceLevels.SPECIFIC_ROLES); track("governance_option_selected", { level: GovernanceLevels.SPECIFIC_ROLES }); }}
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? 0 : -1}
                id="gov-roles"
                ref={radioRefs[1]}
              >
                <div className="card-label">{t("optionRoles")}</div>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={governanceLevel === GovernanceLevels.IT_REQUEST_ONLY}
                className={`card ${governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? 'selected' : ''}`}
                onClick={() => { setGovernanceLevel(GovernanceLevels.IT_REQUEST_ONLY); track("governance_option_selected", { level: GovernanceLevels.IT_REQUEST_ONLY }); }}
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? 0 : -1}
                id="gov-it"
                ref={radioRefs[2]}
              >
                <div className="card-label">{t("optionIT")}</div>
              </button>
            </div>
            <div className="card-description">
              {governanceLevel === GovernanceLevels.ALL_MEMBERS && t("descAll")}
              {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && t("descRoles")}
              {governanceLevel === GovernanceLevels.IT_REQUEST_ONLY && t("descIT")}
            </div>

            {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && (
              <div ref={peopleBoxRef} className="relative mt-8">
                <div className="field">
                  <label className="field-label">{t("labelRolesGroups")}</label>
                  <p className="field-helper">{t("subtleRolesGroups")}</p>
                  <div className={`w-full rounded-md border ${rolesRequiredError ? 'border-red-400' : showPeopleMenu ? 'border-blue-500' : 'border-neutral-300'} px-3 py-2 min-h-[42px] flex flex-wrap gap-2 items-center cursor-text bg-white transition-colors`} onClick={() => setShowPeopleMenu(true)}>
                    {rolesOrGroups.length === 0 ? (
                      <span className="text-sm text-neutral-400">Search for people or groups</span>
                    ) : (
                      rolesOrGroups.map((p) => (
                        <span key={p} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {p}
                          <button aria-label={`Remove ${p}`} onClick={(e) => { e.stopPropagation(); removePerson(p); }} className="text-blue-500 hover:text-blue-700 leading-none">×</button>
                        </span>
                      ))
                    )}
                    <input
                      className="flex-1 min-w-[12rem] outline-none text-sm bg-transparent border-0"
                      placeholder=""
                      value={peopleInput}
                      onChange={(e) => setPeopleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); addPerson(); }
                      }}
                      onFocus={() => setShowPeopleMenu(true)}
                    />
                  </div>
                  {rolesRequiredError && <p className="text-xs text-red-600 mt-1">{rolesRequiredError}</p>}
                  {showPeopleMenu && (
                    <div className="absolute z-20 mt-2 w-full max-w-xl rounded-lg border border-neutral-200 bg-white shadow-lg">
                      {peopleSuggestions.filter(s => s.toLowerCase().includes(peopleInput.toLowerCase()) && !rolesOrGroups.includes(s)).map((s) => (
                        <button
                          key={s}
                          className="block w-full text-left px-4 py-2.5 text-sm hover:bg-neutral-50 first:rounded-t-lg last:rounded-b-lg"
                          onClick={() => {
                            if (!rolesOrGroups.includes(s)) setRolesOrGroups((p) => [...p, s]);
                            setShowPeopleMenu(false);
                            setPeopleInput("");
                            setTouched(true);
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {governanceLevel === GovernanceLevels.IT_REQUEST_ONLY && (
              <div className="mt-8">
                <div ref={roleBoxRef} className="field relative">
                  <label className="field-label">{t("labelExceptionRoles")}</label>
                  <p className="field-helper">{t("subtleExceptionRoles")}</p>
                  <div className={`w-full rounded-md border ${showRoleMenu ? 'border-blue-500' : 'border-neutral-300'} px-3 py-2 min-h-[42px] flex flex-wrap gap-2 items-center cursor-text bg-white transition-colors`} onClick={() => setShowRoleMenu(true)}>
                    {exceptionRoles.length === 0 ? (
                      <span className="text-sm text-neutral-400">Search for people or groups</span>
                    ) : (
                      exceptionRoles.map((r) => (
                        <span key={r} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {r}
                          <button aria-label={`Remove ${r}`} onClick={(e) => { e.stopPropagation(); const person = r; setExceptionRoles((p) => p.filter((x) => x !== person)); setTouched(true); }} className="text-blue-500 hover:text-blue-700 leading-none">×</button>
                        </span>
                      ))
                    )}
                    <input
                      className="flex-1 min-w-[12rem] outline-none text-sm bg-transparent border-0"
                      placeholder=""
                      value={peopleInput}
                      onChange={(e) => setPeopleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { 
                          e.preventDefault(); 
                          const v = peopleInput.trim();
                          if (v && !exceptionRoles.includes(v)) {
                            setExceptionRoles((p) => [...p, v]);
                            setPeopleInput("");
                            setShowRoleMenu(false);
                            setTouched(true);
                          }
                        }
                      }}
                      onFocus={() => setShowRoleMenu(true)}
                    />
                  </div>
                  {showRoleMenu && (
                    <div className="absolute z-20 mt-2 w-full max-w-xl rounded-lg border border-neutral-200 bg-white shadow-lg">
                      {peopleSuggestions.filter(s => s.toLowerCase().includes(peopleInput.toLowerCase()) && !exceptionRoles.includes(s)).map((s) => (
                        <button
                          key={s}
                          className="block w-full text-left px-4 py-2.5 text-sm hover:bg-neutral-50 first:rounded-t-lg last:rounded-b-lg"
                          onClick={() => {
                            if (!exceptionRoles.includes(s)) setExceptionRoles((p) => [...p, s]);
                            setShowRoleMenu(false);
                            setPeopleInput("");
                            setTouched(true);
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="field">
                  <label className="field-label">Custom message</label>
                  <p className="field-helper">Shown to team members when they try to create a workspace in Postman.</p>
                  <div style={{ backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '8px' }}>
                    <div>
                      <div className="message-toolbar">
                        <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n**bold**" : "**bold**"))}><strong>B</strong></button>
                        <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n*italic*" : "*italic*"))}><em>I</em></button>
                        <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? '\n[link](https://example.com)' : '[link](https://example.com)'))}>Link</button>
                        <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n- item" : "- item"))}>List</button>
                        <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n`code`" : "`code`"))}>Code</button>
                      </div>
                      <textarea
                        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-300"
                        style={{ height: '140px' }}
                        value={itRequestMessage}
                        onChange={(e) => { setItRequestMessage(e.target.value); setTouched(true); }}
                        placeholder={t("messagePlaceholder")}
                        maxLength={1000}
                      />
                      <button
                        className="preview-btn"
                        onClick={() => { setShowPreview(true); track("governance_preview_opened", {}); }}
                      >
                        {t("previewButton")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {isDirty && (
            <div className="save-cluster flex items-center gap-3 pl-0">
              <button
                className={`rounded-md px-3 py-2 text-sm font-medium text-white ${isInvalid ? 'bg-neutral-300 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700'}`}
                onClick={onSave}
                disabled={isInvalid}
              >
                {t("save")}
              </button>
              <button className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-neutral-300 hover:bg-neutral-100" onClick={onCancel}>
                {t("cancel")}
              </button>
            </div>
          )}
        </main>
      </div>

      {showPreview && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30" onClick={() => setShowPreview(false)}>
          <div
            className="w-full max-w-3xl rounded-lg bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Preview of Create workspace page"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-semibold text-neutral-900">Workspace creation is restricted</h3>
            <div className="mt-2 flex items-center gap-2 text-sm text-neutral-600">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-neutral-500" aria-hidden="true">
                <path d="M1.5 6.75A2.25 2.25 0 013.75 4.5h16.5A2.25 2.25 0 0122.5 6.75v10.5A2.25 2.25 0 0120.25 19.5H3.75A2.25 2.25 0 011.5 17.25V6.75zm2.659-.75a.75.75 0 00-.659.39l8.25 5.25 8.25-5.25a.75.75 0 00-.659-.39H4.159zM21 8.091l-7.747 4.935a1.5 1.5 0 01-1.506 0L4 8.091v9.159c0 .414.336.75.75.75h15a.75.75 0 00.75-.75V8.091z" />
              </svg>
              <span>Message from your IT Admins</span>
            </div>
            <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-100 p-5">
              <div
                className="font-mono text-[15px] leading-7 text-neutral-900"
                dangerouslySetInnerHTML={{ __html: convertMarkdownLinks(ensurePortalLink(itRequestMessage)) }}
              />
            </div>
            <div className="mt-6">
              <button className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-neutral-300 hover:bg-neutral-100" onClick={() => setShowPreview(false)}>
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

      <PreviewBar
        governance={previewGovernance}
        onPreview={() => setPreviewOpen(true)}
        buttonRef={previewBtnRef}
      />
      <ImageOverlay
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        imgSrc={previewImgSrc}
        returnFocusRef={previewBtnRef}
      />
    </AdminSettingsLayout>
  );
}


