import React, { useState, useEffect, useRef } from "react";

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`${checked ? "bg-blue-600" : "bg-neutral-300"} relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300`}
    >
      <span
        className={`${checked ? "translate-x-6" : "translate-x-1"} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
      />
    </button>
  );
}

export default function WorkspaceGovernanceControls() {
  const initial = {
    itRestriction: false,
    itMessage: "To create a workspace, submit a request through your IT portal.",
    itLink: "",
    exceptionRoles: ["Admin"],
    limitInternal: false,
    allowedPeople: ["team-admins@example.com"],
  };

  const [itRestriction, setItRestriction] = useState(initial.itRestriction);
  const [itMessage, setItMessage] = useState(initial.itMessage);
  const [itLink, setItLink] = useState(initial.itLink);
  const [exceptionRoles, setExceptionRoles] = useState(initial.exceptionRoles);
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

  const [limitInternal, setLimitInternal] = useState(initial.limitInternal);
  const [allowedPeople, setAllowedPeople] = useState(initial.allowedPeople);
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
  const [showItValidation, setShowItValidation] = useState(false);
  const [showPeopleValidation, setShowPeopleValidation] = useState(false);

  const allRoles = [
    { category: "Team", roles: ["Developer", "Community Manager", "API Network Manager", "Partner Manager", "API Governance Manager", "AI Reviewer"] },
    { category: "Admin", roles: ["Admin", "Billing", "Super Admin"] },
  ];

  const peopleSuggestions = [
    "team-admins@example.com",
    "api-governance@example.com",
    "platform-leads@example.com",
  ];

  const itLinkInvalid = !/^https:\/\//.test(itLink.trim());
  const itLinkError = itRestriction && showItValidation && (itLink.trim() === "" || itLinkInvalid)
    ? "Enter a valid https:// link."
    : "";
  const peopleError = limitInternal && showPeopleValidation && allowedPeople.length === 0
    ? "Select at least one reviewer or group."
    : "";

  const isDirty =
    itRestriction !== initial.itRestriction ||
    itMessage !== initial.itMessage ||
    itLink !== initial.itLink ||
    JSON.stringify(exceptionRoles) !== JSON.stringify(initial.exceptionRoles) ||
    limitInternal !== initial.limitInternal ||
    JSON.stringify(allowedPeople) !== JSON.stringify(initial.allowedPeople);

  const isInvalid = Boolean(itLinkError || peopleError);

  const toggleRole = (role) => {
    if (role === "Developer") return;
    setExceptionRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };

  const addPerson = () => {
    const v = peopleInput.trim();
    if (!v) return;
    if (!allowedPeople.includes(v)) setAllowedPeople((p) => [...p, v]);
    setPeopleInput("");
    setShowPeopleMenu(false);
  };

  const removePerson = (v) => setAllowedPeople((p) => p.filter((x) => x !== v));

  const onSave = () => {
    setShowItValidation(true);
    setShowPeopleValidation(true);
    if (isInvalid) return;
    alert("Settings saved");
  };
  const onCancel = () => window.location.reload();

  const t2Title = "Control internal workspace creation and visibility";
  const t2Help = itRestriction
    ? "When enabled, organization-wide sharing of workspaces requires approval."
    : "When enabled, you can limit who can create and review internal workspaces.";

  return (
    <div className="min-h-screen w-full bg-white text-neutral-900 antialiased">
      <div className="mx-auto max-w-4xl pl-0 pr-12 py-10 space-y-8">
        <header className="space-y-1 pl-6">
          <h1 className="text-2xl font-semibold tracking-tight">Workspace governance</h1>
          <p className="text-sm text-neutral-600">Control how workspaces are created and shared in your organization.</p>
        </header>

        <main className="pl-6 pr-6 space-y-10">
          
          <section className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="max-w-2xl">
                <h2 className="text-[17px] font-medium">Control workspace creation through IT systems</h2>
                <p className="text-sm text-neutral-600 mt-1">When enabled, workspace creation happens only through your organization’s IT portal.</p>
              </div>
              <Toggle checked={itRestriction} onChange={(v) => setItRestriction(v)} />
            </div>

            {itRestriction && (
              <div className="rounded-md border border-neutral-200 p-4 space-y-3">
                
                <div className="space-y-1">
                  <label className="block text-sm font-medium">Custom message</label>
                  <p className="text-xs text-neutral-600">Shown when users try to create a workspace directly in Postman.</p>
                  <textarea
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-300"
                    rows={3}
                    value={itMessage}
                    onChange={(e) => setItMessage(e.target.value)}
                    placeholder="To create a workspace, submit a request through your IT portal."
                  />
                </div>

                
                <div className="space-y-1">
                  <label className="block text-sm font-medium">IT portal link</label>
                  <input
                    className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${itLinkError ? 'border-red-400 focus:ring-red-200' : 'border-neutral-300 focus:ring-neutral-300'}`}
                    placeholder="https://company-portal.example.com/create-workspace"
                    value={itLink}
                    onChange={(e) => setItLink(e.target.value)}
                    onBlur={() => setShowItValidation(true)}
                  />
                  {itLinkError && <p className="text-xs text-red-600 mt-1">{itLinkError}</p>}
                </div>

                
                <div className="pt-3">
                  <button
                    className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-neutral-300 text-neutral-800 hover:bg-neutral-100"
                    onClick={() => {
                      setShowItValidation(true);
                      if (itLink.trim() === "" || itLinkInvalid) return;
                      setShowPreview(true);
                    }}
                  >
                    Show Preview
                  </button>
                </div>
              </div>
            )}

            
            {itRestriction && (
              <div ref={roleBoxRef} className="space-y-2 relative">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-medium">Exception roles</label>
                    <p className="text-xs text-neutral-600">Roles that can still create workspaces in Postman.</p>
                  </div>
                </div>
                <div
                  className="flex flex-wrap gap-2 pt-2 rounded-md border border-neutral-300 px-2 py-2"
                  onClick={() => setShowRoleMenu((s) => !s)}
                >
                  {exceptionRoles.map((r) => (
                    <span key={r} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 text-xs">
                      {r}
                      <button aria-label={`Remove ${r}`} onClick={(e) => { e.stopPropagation(); toggleRole(r); }} className="text-neutral-500">×</button>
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
                                  onChange={() => toggleRole(role)}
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
            )}
          </section>

          <hr className="border-neutral-200" />

          
          <section className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="max-w-2xl">
                <h2 className="text-[17px] font-medium">{t2Title}</h2>
                <p className="text-sm text-neutral-600 mt-1">{t2Help}</p>
              </div>
              <Toggle checked={limitInternal} onChange={(v) => setLimitInternal(v)} />
            </div>

            {limitInternal && (
              <div ref={peopleBoxRef} className="space-y-2 relative">
                <label className="block text-sm font-medium">Assigned people and groups</label>
                <p className="text-xs text-neutral-600">Can review internal workspace visibility requests.</p>
                <div className={`w-full rounded-md border ${peopleError ? 'border-red-400' : 'border-neutral-300'} px-2 py-2`}
                     onClick={() => {
                       setShowPeopleMenu((s) => !s);
                     }}>
                  <div className="flex flex-wrap gap-2">
                    {allowedPeople.map((p) => (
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
                        if (e.key === 'Enter') { e.preventDefault(); addPerson(); }
                      }}
                    />
                  </div>
                </div>
                {peopleError && <p className="text-xs text-red-600">{peopleError}</p>}

                {showPeopleMenu && (
                  <div className="absolute z-20 mt-2 w-full max-w-xl rounded-md border border-neutral-200 bg-white p-2 shadow-xl">
                    {peopleSuggestions.map((s) => (
                      <button
                        key={s}
                        className="block w-full text-left px-3 py-2 text-sm hover:bg-neutral-100"
                        onClick={() => {
                          if (!allowedPeople.includes(s)) setAllowedPeople((p) => [...p, s]);
                          setShowPeopleMenu(false);
                          setPeopleInput("");
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          
          {isDirty && (
            <div className="pt-6 flex items-center gap-3 pl-0">
              <button
                className={`rounded-md px-3 py-2 text-sm font-medium text-white ${isInvalid ? 'bg-neutral-300 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700'}`}
                onClick={onSave}
                disabled={isInvalid}
              >
                Save Changes
              </button>
              <button className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-neutral-300 hover:bg-neutral-100" onClick={onCancel}>
                Cancel
              </button>
            </div>
          )}
        </main>
      </div>

      
      {showPreview && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="text-xl font-medium">Create Workspace</h3>
              <button aria-label="Close" onClick={() => setShowPreview(false)} className="text-neutral-500">✕</button>
            </div>
            <p className="mt-4 text-neutral-800 text-left">{itMessage}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-neutral-300 hover:bg-neutral-100" onClick={() => setShowPreview(false)}>
                Cancel
              </button>
              <a
                className="rounded-md px-3 py-2 text-sm font-medium bg-orange-600 text-white hover:bg-orange-700"
                href={itLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowPreview(false)}
              >
                Go to IT Portal
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
