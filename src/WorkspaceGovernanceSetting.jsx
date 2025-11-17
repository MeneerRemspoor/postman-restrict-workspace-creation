import React, { useEffect, useRef, useState } from "react";

const messages = {
  title: "Workspace governance",
  subtitle: "Control how workspaces are created and shared in your organization.",
  helper: "Choose who can create organization-wide internal workspaces and how visibility changes are governed.",
  sectionPeopleWhoCanCreate: "People who can create workspaces:",
  optionAll: "All team members",
  optionAllHelp: "All team members can create organization-wide internal workspaces, except partners and guests.",
  optionRoles: "Specific roles or groups",
  optionRolesHelp: "Only selected roles or groups can create organization-wide internal workspaces. Others must request approval when creating or changing visibility to organization-wide.",
  optionIT: "Via IT request only",
  optionITHelp: "Members can’t create workspaces directly in Postman. Workspaces must be requested through your company’s IT process. Selected exception roles can still create workspaces in Postman and review visibility change requests.",
  labelRolesGroups: "Roles or groups with creation and review permissions",
  labelExceptionRoles: "Roles that can still create workspaces in Postman",
  subtleRolesGroups: "Selected roles or groups can create and review organization-wide workspace changes.",
  subtleExceptionRoles: "These roles can also review visibility change requests.",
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

function CardRadio({ label, help, selected, onSelect, radioId, describedById, onKeyDown, tabIndex, radioRef }) {
  return (
    <button
      id={radioId}
      type="button"
      role="radio"
      aria-checked={selected}
      aria-describedby={describedById}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onClick={onSelect}
      ref={radioRef}
      className={`text-left w-full rounded-lg border p-4 transition shadow-sm hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-300 ${selected ? "border-orange-500 ring-1 ring-orange-200" : "border-neutral-200"}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-1 inline-block h-4 w-4 rounded-full border ${selected ? "border-orange-600 bg-orange-600" : "border-neutral-400"}`}
          aria-hidden="true"
        />
        <div>
          <div className="text-[15px] font-medium">{label}</div>
          <p id={describedById} className="text-xs text-neutral-600 mt-0.5">{help}</p>
        </div>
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
      rolesOrGroups: governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? rolesOrGroups : undefined,
      itRequestMessage: governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? itRequestMessage : undefined,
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
    const auto = withLinks.replace(/(https?:\\/\\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noreferrer" class="text-blue-600 underline">$1</a>');
    return auto.replace(/\\n/g, "<br/>");
  };

  return (
    <div className="min-h-screen w-full bg-white text-neutral-900 antialiased">
      <div className="mx-auto max-w-4xl pl-0 pr-12 py-10 space-y-8">
        <header className="space-y-1 pl-6">
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-neutral-600">{t("subtitle")}</p>
          <p className="text-xs text-neutral-600">{t("helper")}</p>
        </header>

        <main className="pl-6 pr-6 space-y-8">
          <section className="space-y-2">
            <label className="block text-sm font-medium">{t("sectionPeopleWhoCanCreate")}</label>

            <div role="radiogroup" aria-label="Workspace governance" className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <CardRadio
                label={t("optionAll")}
                help={t("optionAllHelp")}
                selected={governanceLevel === GovernanceLevels.ALL_MEMBERS}
                onSelect={() => { setGovernanceLevel(GovernanceLevels.ALL_MEMBERS); track("governance_option_selected", { level: GovernanceLevels.ALL_MEMBERS }); }}
                radioId="gov-all"
                describedById="gov-all-help"
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.ALL_MEMBERS ? 0 : -1}
                radioRef={radioRefs[0]}
              />
              <CardRadio
                label={t("optionRoles")}
                help={t("optionRolesHelp")}
                selected={governanceLevel === GovernanceLevels.SPECIFIC_ROLES}
                onSelect={() => { setGovernanceLevel(GovernanceLevels.SPECIFIC_ROLES); track("governance_option_selected", { level: GovernanceLevels.SPECIFIC_ROLES }); }}
                radioId="gov-roles"
                describedById="gov-roles-help"
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.SPECIFIC_ROLES ? 0 : -1}
                radioRef={radioRefs[1]}
              />
              <CardRadio
                label={t("optionIT")}
                help={t("optionITHelp")}
                selected={governanceLevel === GovernanceLevels.IT_REQUEST_ONLY}
                onSelect={() => { setGovernanceLevel(GovernanceLevels.IT_REQUEST_ONLY); track("governance_option_selected", { level: GovernanceLevels.IT_REQUEST_ONLY }); }}
                radioId="gov-it"
                describedById="gov-it-help"
                onKeyDown={onRadioKeyDown}
                tabIndex={governanceLevel === GovernanceLevels.IT_REQUEST_ONLY ? 0 : -1}
                radioRef={radioRefs[2]}
              />
            </div>

            {governanceLevel === GovernanceLevels.SPECIFIC_ROLES && (
              <div ref={peopleBoxRef} className="mt-3 space-y-2 relative rounded-md border border-neutral-200 p-4">
                <label className="block text-sm font-medium">{t("labelRolesGroups")}</label>
                <p className="text-xs text-neutral-600">{t("subtleRolesGroups")}</p>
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
              <div className="mt-3 space-y-4">
                <div className="rounded-md border border-neutral-200 p-4 space-y-2">
                  <label className="block text-sm font-medium">{t("previewLabel")}</label>
                  <textarea
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    rows={4}
                    value={itRequestMessage}
                    onChange={(e) => { setItRequestMessage(e.target.value); setTouched(true); }}
                    placeholder={t("messagePlaceholder")}
                    maxLength={1000}
                  />
                  <button
                    className="text-sm font-medium rounded-md px-3 py-1 ring-1 ring-neutral-300 hover:bg-neutral-100 w-fit"
                    onClick={() => { setShowPreview(true); track("governance_preview_opened", {}); }}
                  >
                    {t("previewLabel")}
                  </button>
                </div>

                <div ref={roleBoxRef} className="space-y-2 relative">
                  <label className="block text-sm font-medium">{t("labelExceptionRoles")}</label>
                  <p className="text-xs text-neutral-600">{t("subtleExceptionRoles")}</p>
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
            <div className="pt-4 flex items-center gap-3 pl-0">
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


