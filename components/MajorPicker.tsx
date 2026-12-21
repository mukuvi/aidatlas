"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, LoaderCircle, Search } from "lucide-react";
import { loadMajors } from "@/lib/client";
import { formatCurrency } from "@/lib/format";
import type { CollegeSummary, DegreeType, MajorSummary } from "@/lib/types";

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function MajorPicker({
  college,
  degreeType,
  selected,
  onSelect,
}: {
  college: CollegeSummary;
  degreeType: DegreeType;
  selected: MajorSummary | null;
  onSelect: (major: MajorSummary) => void;
}) {
  const inputId = useId();
  const [majors, setMajors] = useState<MajorSummary[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const requestId = useRef(0);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const currentId = ++requestId.current;
    setStatus("loading");
    setError("");
    setMajors([]);
    loadMajors(college.unit_id, degreeType, controller.signal)
      .then((data) => {
        if (controller.signal.aborted || currentId !== requestId.current) return;
        setMajors(data.majors);
        setStatus("ready");
      })
      .catch((err) => {
        if (controller.signal.aborted || currentId !== requestId.current) return;
        setStatus("error");
        setError(
          err instanceof Error
            ? err.message
            : "We could not load majors for this college.",
        );
      });
    return () => controller.abort();
  }, [college.unit_id, degreeType, retryNonce]);

  useEffect(() => {
    setQuery("");
  }, [college.unit_id, degreeType]);

  const filtered = useMemo(() => {
    const normalizedQuery = normalize(query);
    const tokens = normalizedQuery.split(" ").filter(Boolean);
    const matched = tokens.length
      ? majors.filter((major) => {
          const haystack = normalize(`${major.name} ${major.cip_code}`);
          return tokens.every((token) => haystack.includes(token));
        })
      : majors;

    const sorted = [...matched].sort((a, b) => {
      const schoolA = a.at_school ? 1 : 0;
      const schoolB = b.at_school ? 1 : 0;
      if (schoolA !== schoolB) return schoolB - schoolA;
      const payA = a.pay?.amount ?? -1;
      const payB = b.pay?.amount ?? -1;
      if (payA !== payB) return payB - payA;
      return a.name.localeCompare(b.name);
    });

    return sorted.slice(0, tokens.length ? 40 : 12);
  }, [majors, query]);

  const totalMatches = useMemo(() => {
    const normalizedQuery = normalize(query);
    const tokens = normalizedQuery.split(" ").filter(Boolean);
    if (!tokens.length) return majors.length;
    return majors.filter((major) => {
      const haystack = normalize(`${major.name} ${major.cip_code}`);
      return tokens.every((token) => haystack.includes(token));
    }).length;
  }, [majors, query]);

  return (
    <div className="picker">
      <label className="field-label" htmlFor={inputId}>
        Major
      </label>
      {selected ? (
        <div className="selected-major">
          <span className="selected-major-check">
            <Check size={14} aria-hidden="true" />
          </span>
          <div>
            <strong>{selected.name}</strong>
            <span>
              CIP {selected.cip_code}
              {selected.pay?.amount
                ? ` · ${formatCurrency(selected.pay.amount)} first-year pay estimate`
                : ""}
            </span>
          </div>
        </div>
      ) : null}
      <div className="search-input-wrap">
        <Search size={17} aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          className="text-input search-input"
          placeholder={
            selected
              ? "Search to pick a different major"
              : "Search majors, for example Economics or Nursing"
          }
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        {status === "loading" ? (
          <LoaderCircle className="spin" size={17} aria-hidden="true" />
        ) : null}
      </div>
      {status === "loading" ? (
        <p className="field-hint">Loading majors from GradBuddy...</p>
      ) : null}
      {status === "error" ? (
        <div className="inline-alert" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="text-button"
            onClick={() => setRetryNonce((value) => value + 1)}
          >
            Retry
          </button>
        </div>
      ) : null}
      {status === "ready" ? (
        <>
          <p className="field-hint">
            {query.trim()
              ? `${totalMatches} matching major${totalMatches === 1 ? "" : "s"}.`
              : `${majors.length} majors at this school. Showing ${filtered.length} with strong earnings data first.`}
          </p>
          {filtered.length === 0 ? (
            <div className="empty-picker">
              No majors match this search. Try a broader word.
            </div>
          ) : (
            <ul
              className="picker-list picker-list-majors"
              role="listbox"
              aria-label="Major results"
            >
              {filtered.map((major) => {
                const isSelected =
                  selected?.cip_code === major.cip_code &&
                  selected?.name === major.name;
                return (
                  <li
                    key={`${major.cip_code}-${major.name}`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <button
                      type="button"
                      className={`picker-option ${isSelected ? "is-selected" : ""}`}
                      onClick={() => onSelect(major)}
                    >
                      <span className="picker-option-main">
                        <strong>{major.name}</strong>
                        <span>CIP {major.cip_code}</span>
                      </span>
                      <span className="picker-option-meta">
                        {major.at_school ? (
                          <em className="tiny-badge">School data</em>
                        ) : null}
                        {major.pay?.amount ? (
                          <span>{formatCurrency(major.pay.amount)}</span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : null}
    </div>
  );
}
