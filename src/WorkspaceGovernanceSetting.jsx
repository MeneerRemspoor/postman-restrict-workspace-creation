import React, { useEffect, useRef, useState } from "react";

const messages = {
  title: "Workspace governance",
  subtitle: "Control how workspaces are created and shared in your organization.",
  helper: "Choose who can create organization-wide internal workspaces and how visibility changes are governed.",
  sectionPeopleWhoCanCreate: "People who can create workspaces:",
  optionAll: "All team members",
  optionAllHelp: "All team members can create organization-wide internal workspaces, except partners and guests.",
  optionRoles: "Specific roles or groups",
  optionIT: "Via IT request only",
  descAll: "All team members can create organization-wide internal workspaces, except partners and guests.",
  descRoles: "Only selected roles or groups can create organization-wide internal workspaces. Others request approval for creation or visibility changes to organization-wide.",
  descIT: "Members can’t create workspaces directly in Postman. Requests go through your company’s IT process. Exception roles can still create in Postman and review visibility changes.",
  labelRolesGroups: "Reviewers",
  labelExceptionRoles: "Exception roles",
  subtleRolesGroups: "These reviewers can create organization-wide workspaces and approve visibility changes.",
  subtleExceptionRoles: "These roles can still create workspaces in Postman and review visibility changes.",
  messagePlaceholder: "To create a workspace, submit a request through your IT portal.",
  previewLabel: "Preview message",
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
  const peopleSuggestions = [
    "team-admins@example.com",
    "api-governance@example.com",
    "platform-leads@example.com",
  ];

  const [governanceLevel, setGovernanceLevel] = useState(GovernanceLevels.ALL_MEMBERS);
  const [rolesOrGroups, setRolesOrGroups] = useState(["team-admins@example.com"]);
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
  const addPerson = () => {
    const v = peopleInput.trim();
    if (!v) return;
    if (!rolesOrGroups.includes(v)) setRolesOrGroups((p) => [...p, v]);
    setPeopleInput("");
    setShowPeopleMenu(false);
  };
  const removePerson = (v) => setRolesOrGroups((p) => p.filter((x) => x !== v));

  const rolesRequiredError =
    governanceLevel === GovernanceLevels.SPECIFIC_ROLES && touched && rolesOrGroups.length === 0
      ? t("validationRolesRequired")
      : "";
  const isInvalid = Boolean(rolesRequiredError);

  const initialConfig = {
    governanceLevel: GovernanceLevels.ALL_MEMBERS,
    rolesOrGroups: ["team-admins@example.com"],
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
    <div className="min-h-screen w-full bg-white text-neutral-900 antialiased">
      <div className="mx-auto max-w-4xl pl-0 pr-12 py-10 space-y-6">
        <header className="pl-6">
          <h1 className="wg-title">{t("title")}</h1>
          <p className="wg-subtitle">{t("subtitle")}</p>
          <p className="wg-helper">{t("helper")}</p>
        </header>

        <main className="pl-6 pr-6 space-y-8">
          <section className="space-y-2">
            <label className="block text-sm font-medium">{t("sectionPeopleWhoCanCreate")}</label>

            <div role="radiogroup" aria-label="Workspace governance" className="wg-cards">
              <button
                type="button"
                role="radio"
                aria-checked={governanceLevel === GovernanceLevels.ALL_MEMBERS}
                className={`wg-card ${governanceLevel === GovernanceLevels.ALL_MEMBERS ? 'selected' : ''}`}
                onClick={() => { setGovernanceLevel(GovernanceLevels.ALL_MEMBERS); track("governance_option_selected", { level: GovernanceLevels.ALL_MEMBERS }); }}
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.ALL_MEMBERS ? 0 : -1}
                id="gov-all"
                ref={radioRefs[0]}
              >
                <div className="wg-card-label">All team members</div>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={governanceLevel === GovernanceLevels.SPECIFIC_ROLES}
                className={`wg-card ${governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? 'selected' : ''}`}
                onClick={() => { setGovernanceLevel(GovernanceLevels.SPECIFIC_ROLES); track("governance_option_selected", { level: GovernanceLevels.SPECIFIC_ROLES }); }}
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? 0 : -1}
                id="gov-roles"
                ref={radioRefs[1]}
              >
                <div className="wg-card-label">{t("optionRoles")}</div>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={governanceLevel === GovernanceLevels.IT_REQUEST_ONLY}
                className={`wg-card ${governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? 'selected' : ''}`}
                onClick={() => { setGovernanceLevel(GovernanceLevels.IT_REQUEST_ONLY); track("governance_option_selected", { level: GovernanceLevels.IT_REQUEST_ONLY }); }}
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? 0 : -1}
                id="gov-it"
                ref={radioRefs[2]}
              >
                <div className="wg-card-label">{t("optionIT")}</div>
              </button>
            </div>
            <div className="wg-description">
              {governanceLevel === GovernanceLevels.ALL_MEMBERS && t("descAll")}
              {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && t("descRoles")}
              {governanceLevel === GovernanceLevels.IT_REQUEST_ONLY && t("descIT")}
            </div>

            {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && (
              <div ref={peopleBoxRef} className="wg-fields relative">
                <div>
                  <label className="wg-label">{t("labelRolesGroups")}</label>
                  <p className="wg-help">{t("subtleRolesGroups")}</p>
                </div>
                <div className={`w-full rounded-md border ${rolesRequiredError ? 'border-red-400' : 'border-neutral-300'} px-2 py-2`} onClick={() => setShowPeopleMenu((s) => !s)}>
                  <div className="flex flex-wrap gap-2">
                    {rolesOrGroups.map((p) => (
                      <span key={p} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 text-xs">
                        {p}
                        <button aria-label={`Remove ${p}`} onClick={(e) => { e.stopPropagation(); removePerson(p); }} className="text-neutral-500">×</button>
                      </span>
                    ))}
                    <input
                      className="flex-1 min-w-[12rem] outline-none text-sm"
                      placeholder="Search for people or groups"
                      value={peopleInput}
                      onChange={(e) => setPeopleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); addPerson(); setTouched(true); }
                      }}
                    />
                  </div>
                </div>
                {rolesRequiredError && <p className="text-xs text-red-600">{rolesRequiredError}</p>}
                {showPeopleMenu && (
                  <div className="absolute z-20 mt-2 w-full max-w-xl rounded-md border border-neutral-200 bg-white p-2 shadow-xl">
                    {peopleSuggestions.map((s) => (
                      <button
                        key={s}
                        className="block w-full text-left px-3 py-2 text-sm hover:bg-neutral-100"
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
            )}

            {governanceLevel === GovernanceLevels.IT_REQUEST_ONLY && (
              <div className="wg-fields">
                <div>
                  <label className="wg-label">Message</label>
                  <p className="wg-help">Shown when members try to create a workspace in Postman.</p>
                  <div className="flex items-center gap-2 mb-2">
                    <button className="text-xs px-2 py-1 rounded border border-neutral-300 hover:bg-neutral-50" onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n**bold**" : "**bold**"))}><strong>B</strong></button>
                    <button className="text-xs px-2 py-1 rounded border border-neutral-300 hover:bg-neutral-50" onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n*italic*" : "*italic*"))}><em>I</em></button>
                    <button className="text-xs px-2 py-1 rounded border border-neutral-300 hover:bg-neutral-50" onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? '\n[link](https://example.com)' : '[link](https://example.com)'))}>Link</button>
                    <button className="text-xs px-2 py-1 rounded border border-neutral-300 hover:bg-neutral-50" onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n- item" : "- item"))}>List</button>
                    <button className="text-xs px-2 py-1 rounded border border-neutral-300 hover:bg-neutral-50" onClick={() => setItRequestMessage((v) => v + (v && !v.endsWith("\n") ? "\n`code`" : "`code`"))}>Code</button>
                  </div>
                  <textarea
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    rows={4}
                    value={itRequestMessage}
                    onChange={(e) => { setItRequestMessage(e.target.value); setTouched(true); }}
                    placeholder={t("messagePlaceholder")}
                    maxLength={1000}
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      className="text-sm font-medium rounded-md px-3 py-1 ring-1 ring-neutral-300 hover:bg-neutral-100"
                      onClick={() => { setShowPreview(true); track("governance_preview_opened", {}); }}
                    >
                      {t("previewLabel")}
                    </button>
                  </div>
                </div>

                <div ref={roleBoxRef}>
                  <label className="wg-label">{t("labelExceptionRoles")}</label>
                  <p className="wg-help">{t("subtleExceptionRoles")}</p>
                  <div className="flex flex-wrap gap-2 pt-2 rounded-md border border-neutral-300 px-2 py-2" onClick={() => setShowRoleMenu((s) => !s)}>
                    {exceptionRoles.map((r) => (
                      <span key={r} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 text-xs">
                        {r}
                        <button aria-label={`Remove ${r}`} onClick={(e) => { e.stopPropagation(); toggleRole(r); setTouched(true); }} className="text-neutral-500">×</button>
                      </span>
                    ))}
                  </div>
                  {showRoleMenu && (
                    <div className="absolute z-20 mt-2 w-full max-w-md rounded-md border border-neutral-200 bg-white p-3 shadow-xl">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {allRoles.map(({ category, roles }) => (
                          <div key={category}>
                            <div className="mb-2 font-medium text-neutral-700">{category}</div>
                            <div className="space-y-2">
                              {roles.map((role) => (
                                <label key={role} className={`flex items-center gap-2 ${role === 'Developer' ? 'opacity-50' : ''}`}>
                                  <input
                                    type="checkbox"
                                    disabled={role === 'Developer'}
                                    checked={exceptionRoles.includes(role)}
                                    onChange={() => { toggleRole(role); setTouched(true); }}
                                  />
                                  {role}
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
          </section>

          {isDirty && (
            <div className="mt-6 flex items-center gap-3 pl-0">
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
                {t("close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


