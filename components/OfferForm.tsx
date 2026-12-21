"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, Plus, Trash2 } from "lucide-react";
import { makeId } from "@/lib/client";
import { DEGREE_LABELS, HOUSING_OPTIONS } from "@/lib/schemas";
import type {
  CollegeSummary,
  DegreeType,
  Housing,
  MajorSummary,
  OfferInput,
} from "@/lib/types";
import { CollegePicker } from "./CollegePicker";
import { MajorPicker } from "./MajorPicker";

interface ScholarshipRow {
  id: string;
  name: string;
  amount: string;
  is_recurring: boolean;
}

export function OfferForm({
  mode,
  initialOffer,
  onCancel,
  onSubmit,
}: {
  mode: "new" | "edit";
  initialOffer?: OfferInput;
  onCancel: () => void;
  onSubmit: (offer: OfferInput) => void;
}) {
  const [college, setCollege] = useState<CollegeSummary | null>(
    initialOffer?.college ?? null,
  );
  const [degreeType, setDegreeType] = useState<DegreeType>(
    initialOffer?.degreeType ?? "bachelors",
  );
  const [housing, setHousing] = useState<Housing>(
    initialOffer?.housing ?? "on_campus",
  );
  const [major, setMajor] = useState<MajorSummary | null>(
    initialOffer?.major ?? null,
  );
  const [scholarships, setScholarships] = useState<ScholarshipRow[]>(() =>
    (initialOffer?.scholarships ?? []).map((row) => ({
      id: makeId("sch"),
      name: row.name,
      amount: String(row.amount),
      is_recurring: row.is_recurring,
    })),
  );
  const [error, setError] = useState<string | null>(null);

  const degrees = useMemo<DegreeType[]>(
    () => (college?.degrees?.length ? college.degrees : ["bachelors"]),
    [college],
  );

  function handleCollegeSelect(next: CollegeSummary | null) {
    if (!next) {
      setCollege(null);
      setMajor(null);
      setError(null);
      return;
    }
    setCollege(next);
    setDegreeType(next.degrees?.[0] ?? "bachelors");
    setHousing(next.default_housing ?? "on_campus");
    setMajor(null);
    setError(null);
  }

  function handleDegreeChange(next: DegreeType) {
    setDegreeType(next);
    setMajor(null);
  }

  function addScholarship() {
    if (scholarships.length >= 5) return;
    setScholarships((rows) => [
      ...rows,
      { id: makeId("sch"), name: "", amount: "", is_recurring: true },
    ]);
  }

  function updateScholarship(id: string, patch: Partial<ScholarshipRow>) {
    setScholarships((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  }

  function removeScholarship(id: string) {
    setScholarships((rows) => rows.filter((row) => row.id !== id));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!college) {
      setError("Choose a college first.");
      return;
    }
    if (!major) {
      setError("Choose a major for this offer.");
      return;
    }

    const parsedScholarships = [];
    for (const row of scholarships) {
      const amount = Number(row.amount);
      if (!row.name.trim()) {
        setError("Give each outside scholarship a name, or remove the empty row.");
        return;
      }
      if (
        row.amount.trim() === "" ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 1_000_000
      ) {
        setError("Enter a valid yearly amount for each outside scholarship.");
        return;
      }
      parsedScholarships.push({
        name: row.name.trim(),
        amount,
        is_recurring: row.is_recurring,
      });
    }

    setError(null);
    onSubmit({
      id: initialOffer?.id ?? makeId("offer"),
      college,
      major,
      degreeType,
      housing,
      scholarships: parsedScholarships,
    });
  }

  return (
    <form className="offer-form" onSubmit={handleSubmit} noValidate>
      <div className="offer-form-head">
        <div>
          <p className="eyebrow">Offer details</p>
          <h3>{mode === "new" ? "Add a college offer" : "Edit this offer"}</h3>
        </div>
        <button
          type="button"
          className="btn btn-small btn-ghost"
          onClick={onCancel}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          All offers
        </button>
      </div>

      <div className="form-block">
        <CollegePicker selected={college} onSelect={handleCollegeSelect} />
      </div>

      {college ? (
        <>
          <div className="form-grid-two form-block">
            <label className="field">
              <span className="field-label">Degree type</span>
              <select
                className="select-input"
                value={degreeType}
                onChange={(event) =>
                  handleDegreeChange(event.target.value as DegreeType)
                }
              >
                {degrees.map((degree) => (
                  <option key={degree} value={degree}>
                    {DEGREE_LABELS[degree] ?? degree}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Housing plan</span>
              <select
                className="select-input"
                value={housing}
                onChange={(event) => setHousing(event.target.value as Housing)}
              >
                {HOUSING_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-block">
            <MajorPicker
              college={college}
              degreeType={degreeType}
              selected={major}
              onSelect={(nextMajor) => {
                setMajor(nextMajor);
                setError(null);
              }}
            />
          </div>

          <div className="scholarship-box">
            <div className="scholarship-head">
              <div>
                <h4>Outside scholarships</h4>
                <p>
                  Optional. GradBuddy estimates aid from your income first, then
                  we keep that estimate and layer these awards on top.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-small btn-ghost"
                onClick={addScholarship}
                disabled={scholarships.length >= 5}
              >
                <Plus size={14} aria-hidden="true" />
                Add award
              </button>
            </div>

            {scholarships.length === 0 ? (
              <p className="scholarship-empty">
                No outside scholarships yet. Add one to test how a local award or
                renewable scholarship changes the plan.
              </p>
            ) : (
              <div className="scholarship-rows">
                {scholarships.map((row, index) => (
                  <div className="scholarship-row" key={row.id}>
                    <label className="field">
                      <span className="field-label">
                        Award {index + 1} name
                      </span>
                      <input
                        type="text"
                        className="text-input"
                        placeholder="e.g. Rotary Club scholarship"
                        value={row.name}
                        onChange={(event) =>
                          updateScholarship(row.id, { name: event.target.value })
                        }
                        maxLength={120}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Yearly amount</span>
                      <div className="money-input">
                        <span aria-hidden="true">$</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step={100}
                          placeholder="2000"
                          value={row.amount}
                          onChange={(event) =>
                            updateScholarship(row.id, {
                              amount: event.target.value,
                            })
                          }
                        />
                      </div>
                    </label>
                    <label className="checkbox-field scholarship-recurring">
                      <input
                        type="checkbox"
                        checked={row.is_recurring}
                        onChange={(event) =>
                          updateScholarship(row.id, {
                            is_recurring: event.target.checked,
                          })
                        }
                      />
                      <span>Renews each year</span>
                    </label>
                    <button
                      type="button"
                      className="icon-button scholarship-remove"
                      aria-label={`Remove award ${index + 1}`}
                      onClick={() => removeScholarship(row.id)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error ? (
            <div className="inline-alert" role="alert">
              {error}
            </div>
          ) : null}

          <div className="offer-form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancel}
            >
              Cancel
            </button>
            <div className="offer-form-submit">
              {!major ? (
                <span className="submit-hint">Choose a major to continue.</span>
              ) : null}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!major}
              >
                {mode === "new" ? "Add this offer" : "Apply changes"}
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="offer-form-empty">
          <p>
            Pick a college above to load its degree types, housing options, and
            majors from GradBuddy.
          </p>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            <ChevronLeft size={15} aria-hidden="true" />
            Back to offers
          </button>
        </div>
      )}
    </form>
  );
}
