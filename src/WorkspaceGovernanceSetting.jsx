import React, { useEffect, useRef, useState } from "react";
import AdminSettingsLayout from "./components/AdminSettingsLayout.tsx";

const messages = {
  title: "Workspace governance",
  subtitle: "Control how workspaces are created and shared in your organization.",
  sectionPeopleWhoCanCreate: "Workspace governance level",
  optionAll: "No restrictions",
  optionAllHelp: "All organization members can create workspaces, except partners and guests. Approvals may still apply for Partner or Public workspaces.",
  optionRoles: "Limited restrictions",
  optionIT: "Fully restricted",
  descAll: "All members can create and share Internal workspaces, except partners and guests. Creating Partner or Public workspaces may require approval.",
  descRoles: "All members can create Internal workspaces. Only specific roles can make workspaces visible across the organization. Others must request approval. Partner or Public workspaces may require approval.",
  descIT: "Only people with specified roles can create workspaces in Postman directly. Other members must submit requests through your company's IT process. Sharing workspaces org-wide requires approval from those roles.",
  labelRolesGroups: "Exception roles",
  labelExceptionRoles: "Exception roles",
  subtleRolesGroups: "These roles can create and share workspaces with org-wide visibility and approve visibility requests.",
  subtleExceptionRoles: "These roles can create and share workspaces in Postman and approve org-wide visibility requests.",
  messagePlaceholder: "Workspace creation is managed by your IT team. To create one, submit a request through your company's IT portal.",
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
  const [rolesOrGroups, setRolesOrGroups] = useState(["Admin"]);
  const [itRequestMessage, setItRequestMessage] = useState(t("messagePlaceholder"));
  const [exceptionRoles, setExceptionRoles] = useState(["Admin"]);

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

  const [showReviewersMenu, setShowReviewersMenu] = useState(false);
  const reviewersBoxRef = useRef(null);
  useEffect(() => {
    if (!showReviewersMenu) return;
    const handleOutside = (e) => {
      if (reviewersBoxRef.current && !reviewersBoxRef.current.contains(e.target)) {
        setShowReviewersMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showReviewersMenu]);

  const [showPreview, setShowPreview] = useState(false);
  const [touched, setTouched] = useState(false);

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
    if (role === "Developer") return;
    setExceptionRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };
  const toggleReviewerRole = (role) => {
    if (role === "Developer") return;
    setRolesOrGroups((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
    setTouched(true);
  };

  const rolesRequiredError =
    governanceLevel === GovernanceLevels.SPECIFIC_ROLES && touched && rolesOrGroups.length === 0
      ? t("validationRolesRequired")
      : "";
  const isInvalid = Boolean(rolesRequiredError);

  const initialConfig = {
    governanceLevel: GovernanceLevels.ALL_MEMBERS,
    rolesOrGroups: ["Admin"],
    itRequestMessage: t("messagePlaceholder"),
    exceptionRoles: ["Admin"],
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
    const auto = withLinks.replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noreferrer" class="text-blue-600 underline">$1</a>');
    return auto.replace(/\n/g, "<br/>");
  };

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
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div className="indicator"></div>
                  <div className="label">{t("optionAll")}</div>
                </div>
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
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div className="indicator"></div>
                  <div className="label">{t("optionRoles")}</div>
                </div>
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
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div className="indicator"></div>
                  <div className="label">{t("optionIT")}</div>
                </div>
              </button>
            </div>
            <div className="card-description">
              {governanceLevel === GovernanceLevels.ALL_MEMBERS && t("descAll")}
              {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && t("descRoles")}
              {governanceLevel === GovernanceLevels.IT_REQUEST_ONLY && t("descIT")}
            </div>

            {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && (
              <div ref={reviewersBoxRef} className="relative mt-8">
                <div className="field">
                  <label className="field-label">{t("labelRolesGroups")}</label>
                  <p className="field-helper">{t("subtleRolesGroups")}</p>
                  <div className={`w-full rounded-md border ${rolesRequiredError ? 'border-red-400 ring-2 ring-red-200' : showReviewersMenu ? 'border-blue-500 ring-2 ring-blue-200' : 'border-neutral-300'} px-3 py-2 min-h-[42px] flex flex-wrap gap-2 items-center cursor-text bg-white`} onClick={() => setShowReviewersMenu((s) => !s)}>
                    {rolesOrGroups.length === 0 ? (
                      <span className="text-sm text-neutral-400">Search for roles</span>
                    ) : (
                      rolesOrGroups.map((r) => (
                        <span key={r} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {r}
                          <button aria-label={`Remove ${r}`} onClick={(e) => { e.stopPropagation(); toggleReviewerRole(r); }} className="text-blue-500 hover:text-blue-700 leading-none">×</button>
                        </span>
                      ))
                    )}
                  </div>
                  {rolesRequiredError && <p className="text-xs text-red-600 mt-1">{rolesRequiredError}</p>}
                  {showReviewersMenu && (
                    <div className="absolute z-20 mt-2 w-full max-w-md rounded-lg border border-neutral-200 bg-white p-4 shadow-lg">
                      <div className="grid grid-cols-2 gap-6 role-dropdown">
                        {allRoles.map(({ category, roles }) => (
                          <div key={category} className="text-left">
                            <div className="mb-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide text-left">{category}</div>
                            <div className="space-y-2">
                              {roles.map((role) => (
                                <label key={role} className={`cursor-pointer ${role === 'Developer' ? 'opacity-50 cursor-not-allowed' : 'hover:bg-neutral-50 -mx-1 px-1 py-1 rounded'}`}>
                                  <input
                                    type="checkbox"
                                    disabled={role === 'Developer'}
                                    checked={rolesOrGroups.includes(role)}
                                    onChange={() => { toggleReviewerRole(role); }}
                                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <span className="text-sm text-neutral-700">{role}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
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
                  <div className={`w-full rounded-md border ${showRoleMenu ? 'border-blue-500 ring-2 ring-blue-200' : 'border-neutral-300'} px-3 py-2 min-h-[42px] flex flex-wrap gap-2 items-center cursor-text bg-white`} onClick={() => setShowRoleMenu((s) => !s)}>
                    {exceptionRoles.length === 0 ? (
                      <span className="text-sm text-neutral-400">Search for roles</span>
                    ) : (
                      exceptionRoles.map((r) => (
                        <span key={r} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {r}
                          <button aria-label={`Remove ${r}`} onClick={(e) => { e.stopPropagation(); toggleRole(r); setTouched(true); }} className="text-blue-500 hover:text-blue-700 leading-none">×</button>
                        </span>
                      ))
                    )}
                  </div>
                  {showRoleMenu && (
                    <div className="absolute z-20 mt-2 w-full max-w-md rounded-lg border border-neutral-200 bg-white p-4 shadow-lg">
                      <div className="grid grid-cols-2 gap-6 role-dropdown">
                        {allRoles.map(({ category, roles }) => (
                          <div key={category} className="text-left">
                            <div className="mb-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide text-left">{category}</div>
                            <div className="space-y-2">
                              {roles.map((role) => (
                                <label key={role} className={`cursor-pointer ${role === 'Developer' ? 'opacity-50 cursor-not-allowed' : 'hover:bg-neutral-50 -mx-1 px-1 py-1 rounded'}`}>
                                  <input
                                    type="checkbox"
                                    disabled={role === 'Developer'}
                                    checked={exceptionRoles.includes(role)}
                                    onChange={() => { toggleRole(role); setTouched(true); }}
                                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <span className="text-sm text-neutral-700">{role}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="field">
                  <label className="field-label">Custom message</label>
                  <p className="field-helper">This message is shown when members try to create a workspace in Postman.</p>
                  <div className="message-toolbar">
                    <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n**bold**" : "**bold**"))}><strong>B</strong></button>
                    <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n*italic*" : "*italic*"))}><em>I</em></button>
                    <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? '\n[link](https://example.com)' : '[link](https://example.com)'))}>Link</button>
                    <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n- item" : "- item"))}>List</button>
                    <button onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n`code`" : "`code`"))}>Code</button>
                  </div>
                  <textarea
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    rows={4}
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
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="text-xl font-medium">{t("previewLabel")}</h3>
              <button aria-label="Close" onClick={() => setShowPreview(false)} className="text-neutral-500">✕</button>
            </div>
            <div
              className="mt-4 text-neutral-800 text-left prose prose-neutral max-w-none"
              dangerouslySetInnerHTML={{ __html: convertMarkdownLinks(itRequestMessage) }}
            />
            <div className="mt-6 flex justify-end">
              <button className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-neutral-300 hover:bg-neutral-100" onClick={() => setShowPreview(false)}>
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminSettingsLayout>
  );
}


