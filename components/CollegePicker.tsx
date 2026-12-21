"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Landmark, LoaderCircle, MapPin, Search } from "lucide-react";
import { searchColleges } from "@/lib/client";
import { DEGREE_LABELS } from "@/lib/schemas";
import type { CollegeSummary } from "@/lib/types";

export function CollegePicker({
  selected,
  onSelect,
}: {
  selected: CollegeSummary | null;
  onSelect: (college: CollegeSummary | null) => void;
}) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CollegeSummary[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [searchedFor, setSearchedFor] = useState("");
  const requestId = useRef(0);

  useEffect(() => {
    if (selected) return;
    const controller = new AbortController();
    const trimmed = query.trim();
    const currentId = ++requestId.current;
    setStatus("loading");
    setError("");
    const timer = window.setTimeout(
      async () => {
        try {
          const data = await searchColleges(trimmed, undefined, controller.signal);
          if (currentId !== requestId.current) return;
          setResults(data.colleges);
          setStatus("ready");
          setSearchedFor(trimmed);
        } catch (err) {
          if (controller.signal.aborted) return;
          if (currentId !== requestId.current) return;
          setStatus("error");
          setError(
            err instanceof Error
              ? err.message
              : "We could not search colleges right now.",
          );
        }
      },
      trimmed ? 220 : 0,
    );
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, selected]);

  if (selected) {
    return (
      <div className="selected-entity">
        <div className="selected-entity-icon">
          <Landmark size={20} aria-hidden="true" />
        </div>
        <div className="selected-entity-body">
          <span className="field-label">College</span>
          <strong>{selected.name}</strong>
          <span className="muted-line">
            <MapPin size={13} aria-hidden="true" />
            {[selected.city, selected.state].filter(Boolean).join(", ")}
            {selected.sector ? ` · ${selected.sector === "public" ? "Public" : "Private"}` : ""}
            {selected.degrees?.length
              ? ` · ${selected.degrees.map((d) => DEGREE_LABELS[d] ?? d).join(", ")}`
              : ""}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-small btn-ghost"
          onClick={() => onSelect(null)}
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <div className="picker">
      <label className="field-label" htmlFor={inputId}>
        College
      </label>
      <div className="search-input-wrap">
        <Search size={17} aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          className="text-input search-input"
          placeholder="Start typing a college name, for example Carleton"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        {status === "loading" ? (
          <LoaderCircle className="spin" size={17} aria-hidden="true" />
        ) : null}
      </div>
      <p className="field-hint">
        {query.trim()
          ? `Showing matches for "${query.trim()}".`
          : "Popular starting points. Search all 5,900+ US colleges and universities."}
      </p>
      {status === "error" ? (
        <div className="inline-alert" role="alert">
          {error}
        </div>
      ) : null}
      {status === "ready" && results.length === 0 ? (
        <div className="empty-picker">
          No colleges match &ldquo;{searchedFor}&rdquo;. Try the full name or a
          larger city.
        </div>
      ) : null}
      {results.length > 0 ? (
        <ul className="picker-list" role="listbox" aria-label="College results">
          {results.map((college) => (
            <li key={college.unit_id} role="option" aria-selected={false}>
              <button
                type="button"
                className="picker-option"
                onClick={() => onSelect(college)}
              >
                <span className="picker-option-main">
                  <strong>{college.name}</strong>
                  <span>
                    <MapPin size={12} aria-hidden="true" />
                    {[college.city, college.state].filter(Boolean).join(", ")}
                    {college.sector ? ` · ${college.sector === "public" ? "Public" : "Private"}` : ""}
                  </span>
                </span>
                <span className="picker-option-meta">
                  {college.degrees
                    ?.map((degree) => DEGREE_LABELS[degree] ?? degree)
                    .join(", ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
