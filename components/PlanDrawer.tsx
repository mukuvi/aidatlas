"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  GraduationCap,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { DEGREE_LABELS, HOUSING_OPTIONS, US_STATES } from "@/lib/schemas";
import type { OfferInput, Scenario, StudentProfile } from "@/lib/types";
import { AtlasMark } from "./AtlasMark";
import { OfferForm } from "./OfferForm";

interface ProfileForm {
  homeState: string;
  familyIncome: string;
  parentContribution: string;
  studentContribution: string;
}

function toProfileForm(profile: StudentProfile): ProfileForm {
  return {
    homeState: profile.homeState || "MN",
    familyIncome: String(profile.familyIncome ?? ""),
    parentContribution: String(profile.parentContribution ?? "0"),
    studentContribution: String(profile.studentContribution ?? "0"),
  };
}

function validateProfile(form: ProfileForm): {
  ok: boolean;
  profile?: StudentProfile;
  errors: Partial<Record<keyof ProfileForm, string>>;
} {
  const errors: Partial<Record<keyof ProfileForm, string>> = {};
  const state = form.homeState.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(state)) errors.homeState = "Choose your home state.";

  const parseMoney = (raw: string, allowEmptyZero: boolean) => {
    if (raw.trim() === "") return allowEmptyZero ? 0 : NaN;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 10_000_000) return NaN;
    return value;
  };

  const income = parseMoney(form.familyIncome, false);
  if (!Number.isFinite(income)) {
    errors.familyIncome = "Enter a yearly household income of $0 or more.";
  }
  const parent = parseMoney(form.parentContribution, true);
  if (!Number.isFinite(parent)) {
    errors.parentContribution = "Enter $0 or a positive yearly amount.";
  }
  const student = parseMoney(form.studentContribution, true);
  if (!Number.isFinite(student)) {
    errors.studentContribution = "Enter $0 or a positive yearly amount.";
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    profile: ok
      ? {
          homeState: state,
          familyIncome: income,
          parentContribution: parent,
          studentContribution: student,
        }
      : undefined,
  };
}

function housingLabel(value: OfferInput["housing"]): string {
  return (
    HOUSING_OPTIONS.find((option) => option.value === value)?.label ?? value
  );
}

export function PlanDrawer({
  initialScenario,
  initialTab,
  focusOfferId,
  isFirstRun,
  onClose,
  onSave,
}: {
  initialScenario: Scenario;
  initialTab: "profile" | "offers";
  focusOfferId?: string;
  isFirstRun: boolean;
  onClose: () => void;
  onSave: (scenario: Scenario) => void;
}) {
  const [tab, setTab] = useState<"profile" | "offers">(initialTab);
  const [profileForm, setProfileForm] = useState<ProfileForm>(() =>
    toProfileForm(initialScenario.profile),
  );
  const [offers, setOffers] = useState<OfferInput[]>(initialScenario.offers);
  const [activeOfferId, setActiveOfferId] = useState<string | "new" | null>(
    focusOfferId ?? (initialScenario.offers.length === 0 ? "new" : null),
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const profileCheck = useMemo(
    () => validateProfile(profileForm),
    [profileForm],
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function updateField(field: keyof ProfileForm, value: string) {
    setProfileForm((current) => ({ ...current, [field]: value }));
    setSaveError(null);
  }

  function handleProfileContinue() {
    if (!profileCheck.ok) return;
    setTab("offers");
  }

  function handleSave() {
    if (!profileCheck.ok || !profileCheck.profile) {
      setTab("profile");
      setSaveError("Finish your profile before saving the comparison.");
      return;
    }
    if (offers.length === 0) {
      setSaveError("Add at least one college offer before saving.");
      return;
    }
    onSave({
      version: 1,
      profile: profileCheck.profile,
      offers: offers.slice(0, 4),
    });
  }

  function addOffer(offer: OfferInput) {
    setOffers((current) => [...current, offer].slice(0, 4));
    setActiveOfferId(null);
    setSaveError(null);
  }

  function updateOffer(updated: OfferInput) {
    setOffers((current) =>
      current.map((offer) => (offer.id === updated.id ? updated : offer)),
    );
    setActiveOfferId(null);
    setSaveError(null);
  }

  function removeOffer(id: string) {
    setOffers((current) => current.filter((offer) => offer.id !== id));
    if (activeOfferId === id) setActiveOfferId(null);
  }

  const activeOffer =
    activeOfferId && activeOfferId !== "new"
      ? offers.find((offer) => offer.id === activeOfferId)
      : undefined;

  const stateName =
    US_STATES.find(([code]) => code === profileForm.homeState)?.at(1) ??
    profileForm.homeState;

  return (
    <motion.div
      className="drawer-backdrop"
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        className="plan-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-drawer-title"
        ref={dialogRef}
        tabIndex={-1}
        initial={{ opacity: 0, y: 26, scale: 0.975 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
      >
        <header className="drawer-header">
          <div className="drawer-title-wrap">
            <AtlasMark withWordmark={false} />
            <div>
              <p className="eyebrow">
                {isFirstRun ? "Build your comparison" : "Edit comparison"}
              </p>
              <h2 id="plan-drawer-title">Plan setup</h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close plan setup"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="drawer-progress" role="tablist" aria-label="Plan setup steps">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "profile"}
            className={`progress-step ${tab === "profile" ? "is-active" : ""}`}
            onClick={() => setTab("profile")}
          >
            <span className="progress-number">
              {profileCheck.ok ? <Check size={13} aria-hidden="true" /> : "1"}
            </span>
            Your profile
          </button>
          <span className="progress-line" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={tab === "offers"}
            className={`progress-step ${tab === "offers" ? "is-active" : ""}`}
            onClick={() => setTab("offers")}
          >
            <span className={`progress-number ${offers.length > 0 ? "is-done" : ""}`}>
              {offers.length > 0 ? <Check size={13} aria-hidden="true" /> : "2"}
            </span>
            Offers
            {offers.length > 0 ? (
              <span className="progress-count">{offers.length}/4</span>
            ) : null}
          </button>
        </div>

        <div className="drawer-body">
          {tab === "profile" ? (
            <div className="profile-step">
              <div className="profile-step-intro">
                <span className="step-icon">
                  <GraduationCap size={22} aria-hidden="true" />
                </span>
                <div>
                  <h3>Tell us who the plan is for</h3>
                  <p>
                    These numbers shape every offer. Use your best estimate now;
                    you can edit and rerun the comparison at any time.
                  </p>
                </div>
              </div>

              <div className="profile-form-grid">
                <label className="field">
                  <span className="field-label">Home state</span>
                  <select
                    className={`select-input ${profileCheck.errors.homeState ? "has-error" : ""}`}
                    value={profileForm.homeState}
                    onChange={(event) => updateField("homeState", event.target.value)}
                  >
                    {US_STATES.map(([code, name]) => (
                      <option key={code} value={code}>
                        {name} ({code})
                      </option>
                    ))}
                  </select>
                  <span className="field-hint">
                    Determines in-state versus out-of-state tuition.
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Household income, before taxes</span>
                  <div
                    className={`money-input ${
                      profileCheck.errors.familyIncome ? "has-error" : ""
                    }`}
                  >
                    <span aria-hidden="true">$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1000}
                      placeholder="52000"
                      value={profileForm.familyIncome}
                      onChange={(event) =>
                        updateField("familyIncome", event.target.value)
                      }
                    />
                    <em>per year</em>
                  </div>
                  {profileCheck.errors.familyIncome ? (
                    <span className="field-error">
                      {profileCheck.errors.familyIncome}
                    </span>
                  ) : (
                    <span className="field-hint">
                      Used only to estimate grants and aid.
                    </span>
                  )}
                </label>

                <label className="field">
                  <span className="field-label">Family contribution</span>
                  <div
                    className={`money-input ${
                      profileCheck.errors.parentContribution ? "has-error" : ""
                    }`}
                  >
                    <span aria-hidden="true">$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={500}
                      placeholder="2500"
                      value={profileForm.parentContribution}
                      onChange={(event) =>
                        updateField("parentContribution", event.target.value)
                      }
                    />
                    <em>per year</em>
                  </div>
                  {profileCheck.errors.parentContribution ? (
                    <span className="field-error">
                      {profileCheck.errors.parentContribution}
                    </span>
                  ) : (
                    <span className="field-hint">
                      What parents or guardians can pay each year. Enter 0 if none.
                    </span>
                  )}
                </label>

                <label className="field">
                  <span className="field-label">Student contribution</span>
                  <div
                    className={`money-input ${
                      profileCheck.errors.studentContribution ? "has-error" : ""
                    }`}
                  >
                    <span aria-hidden="true">$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={500}
                      placeholder="3000"
                      value={profileForm.studentContribution}
                      onChange={(event) =>
                        updateField("studentContribution", event.target.value)
                      }
                    />
                    <em>per year</em>
                  </div>
                  {profileCheck.errors.studentContribution ? (
                    <span className="field-error">
                      {profileCheck.errors.studentContribution}
                    </span>
                  ) : (
                    <span className="field-hint">
                      What you expect to earn or save each year.
                    </span>
                  )}
                </label>
              </div>

              <div className="privacy-callout">
                <ShieldCheck size={19} aria-hidden="true" />
                <div>
                  <strong>Your numbers stay in your browser</strong>
                  <p>
                    AidAtlas sends them to GradBuddy only to calculate a plan,
                    and we do not save your profile or income on our server.
                    Share links encode this profile so the comparison can
                    reopen, so only share them with people you trust.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="offers-step">
              <aside className="profile-summary">
                <div className="profile-summary-head">
                  <div>
                    <p className="eyebrow">Student profile</p>
                    <h3>One profile, every offer</h3>
                  </div>
                  <button
                    type="button"
                    className="btn btn-small btn-ghost"
                    onClick={() => setTab("profile")}
                  >
                    <Pencil size={13} aria-hidden="true" />
                    Edit
                  </button>
                </div>
                <dl className="profile-summary-list">
                  <div>
                    <dt>Home state</dt>
                    <dd>{stateName}</dd>
                  </div>
                  <div>
                    <dt>Household income</dt>
                    <dd>
                      {profileCheck.ok
                        ? formatCurrency(profileCheck.profile?.familyIncome)
                        : "Needs a number"}
                    </dd>
                  </div>
                  <div>
                    <dt>Family pays / yr</dt>
                    <dd>
                      {profileCheck.ok
                        ? formatCurrency(profileCheck.profile?.parentContribution)
                        : "Needs a number"}
                    </dd>
                  </div>
                  <div>
                    <dt>Student pays / yr</dt>
                    <dd>
                      {profileCheck.ok
                        ? formatCurrency(profileCheck.profile?.studentContribution)
                        : "Needs a number"}
                    </dd>
                  </div>
                </dl>
                <p className="profile-summary-note">
                  Add up to four offers. The same profile is used for each one,
                  so the comparison stays fair.
                </p>
              </aside>

              <div className="offers-workspace">
                {activeOfferId === "new" ? (
                  <OfferForm
                    key="new"
                    mode="new"
                    onCancel={() => setActiveOfferId(null)}
                    onSubmit={addOffer}
                  />
                ) : activeOffer ? (
                  <OfferForm
                    key={activeOffer.id}
                    mode="edit"
                    initialOffer={activeOffer}
                    onCancel={() => setActiveOfferId(null)}
                    onSubmit={updateOffer}
                  />
                ) : (
                  <div className="offers-list-view">
                    <div className="offers-list-head">
                      <div>
                        <p className="eyebrow">Your offers</p>
                        <h3>
                          {offers.length === 0
                            ? "Add your first college offer"
                            : `${offers.length} offer${offers.length === 1 ? "" : "s"} ready to compare`}
                        </h3>
                      </div>
                      <span className="offer-count-pill">{offers.length}/4</span>
                    </div>

                    {offers.length === 0 ? (
                      <div className="offers-empty">
                        <span className="offers-empty-icon">
                          <GraduationCap size={24} aria-hidden="true" />
                        </span>
                        <h4>Start with the school on your mind</h4>
                        <p>
                          Pick a college, choose a major, and add outside
                          scholarships if you have them. Repeat for up to four
                          offers.
                        </p>
                      </div>
                    ) : (
                      <ul className="offer-list">
                        {offers.map((offer) => (
                          <li className="offer-list-item" key={offer.id}>
                            <div className="offer-list-icon">
                              <GraduationCap size={18} aria-hidden="true" />
                            </div>
                            <div className="offer-list-body">
                              <strong>{offer.college.name}</strong>
                              <span className="offer-list-major">
                                {offer.major.name}
                              </span>
                              <span className="offer-list-meta">
                                <MapPin size={12} aria-hidden="true" />
                                {[offer.college.city, offer.college.state]
                                  .filter(Boolean)
                                  .join(", ")}
                                {" · "}
                                {DEGREE_LABELS[offer.degreeType] ?? offer.degreeType}
                                {" · "}
                                {housingLabel(offer.housing)}
                                {offer.scholarships.length > 0
                                  ? ` · ${offer.scholarships.length} outside award${offer.scholarships.length === 1 ? "" : "s"}`
                                  : ""}
                              </span>
                            </div>
                            <div className="offer-list-actions">
                              <button
                                type="button"
                                className="btn btn-small btn-ghost"
                                onClick={() => setActiveOfferId(offer.id)}
                              >
                                <Pencil size={13} aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                className="icon-button icon-button-danger"
                                aria-label={`Remove ${offer.college.name}`}
                                onClick={() => removeOffer(offer.id)}
                              >
                                <Trash2 size={15} aria-hidden="true" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {offers.length < 4 ? (
                      <button
                        type="button"
                        className="add-offer-button"
                        onClick={() => setActiveOfferId("new")}
                      >
                        <span>
                          <Plus size={18} aria-hidden="true" />
                        </span>
                        <span>
                          <strong>Add another offer</strong>
                          <em>
                            Compare another college or another major at the same
                            school
                          </em>
                        </span>
                      </button>
                    ) : (
                      <p className="offer-limit-note">
                        You have reached the four-offer limit for one comparison.
                      </p>
                    )}

                    {saveError ? (
                      <div className="inline-alert" role="alert">
                        {saveError}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {!(tab === "offers" && activeOfferId !== null) ? (
          <footer className="drawer-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            {tab === "profile" ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleProfileContinue}
                disabled={!profileCheck.ok}
              >
                Continue to offers
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSave}
                disabled={offers.length === 0 || !profileCheck.ok}
              >
                Save comparison
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </footer>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
