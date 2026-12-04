import { useState } from "react";
import {
  BENCHMARKS,
  COMPETITOR_BENCHMARKS,
  FOOTPRINT_MEMORY_BENCHMARKS,
  LANGUAGES,
  OPERATORS,
  SPEC_RULES,
} from "../data/ecosystem.js";
import type { LangKey, OperatorCategory } from "../types.js";
import { CodeBlock, HighlightedCode } from "./CodeBlock.js";

const CATEGORIES: ReadonlyArray<OperatorCategory> = [
  "All",
  "Compare",
  "Inclusion",
  "Existence",
  "Composite",
  "Array",
  "Regex",
];

function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={idx} className="inline-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

export function Hub() {
  const [selectedLang, setSelectedLang] = useState<LangKey>("js");
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<OperatorCategory>("All");

  const activeLang = LANGUAGES.find((l) => l.key === selectedLang) ?? LANGUAGES[0];
  const filteredOps =
    selectedCategory === "All"
      ? OPERATORS
      : OPERATORS.filter((op) => op.category === selectedCategory);

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(activeLang.installCmd);
    } catch {
      // ignore clipboard errors in restricted browsers
    }
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1600);
  };

  return (
    <div className="hub-container">
      {/* Cross-Language Hub */}
      <section id="languages" className="hub-section">
        <div className="section-heading">
          <h2>Cross-Language Ecosystem</h2>
          <p>
            One query semantics contract across Python, TypeScript/JS, Go, Ruby, and C99 — compiled once, zero runtime
            dependencies, built-in Explain/Trace debugging.
          </p>
        </div>

        <div className="lang-tabs" role="tablist" aria-label="Mongory language implementations">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.key}
              type="button"
              role="tab"
              aria-selected={lang.key === selectedLang}
              className={`lang-tab ${lang.key === selectedLang ? "is-active" : ""}`}
              onClick={() => setSelectedLang(lang.key)}
            >
              <span className="lang-tab-name">{lang.name}</span>
              <span className="lang-tab-ver">{lang.version}</span>
            </button>
          ))}
        </div>

        <div className="lang-card">
          <div className="lang-card-info">
            <div className="lang-header-row">
              <div>
                <h3>{activeLang.name}</h3>
                <p className="lang-runtime">{activeLang.runtime}</p>
              </div>
              <a
                className="btn btn-ghost btn-sm"
                href={activeLang.repoUrl}
                target="_blank"
                rel="noreferrer"
              >
                {activeLang.pkg} ↗
              </a>
            </div>

            <div className="install-box">
              <code>{activeLang.installCmd}</code>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => void copyInstall()}>
                {copiedCmd ? "Copied ✓" : "Copy"}
              </button>
            </div>

            <ul className="lang-highlights">
              {activeLang.highlights.map((item) => (
                <li key={item}>
                  <InlineCodeText text={item} />
                </li>
              ))}
            </ul>
          </div>

          <CodeBlock
            code={activeLang.code}
            lang={activeLang.key}
            label={`Equivalent Query Example · ${activeLang.name}`}
          />
        </div>
      </section>

      {/* Operators & mongory-spec v0.5.1 */}
      <section id="operators" className="hub-section">
        <div className="section-heading">
          <h2>18 Operators &amp; mongory-spec v0.5.1</h2>
          <p>
            Verified against{" "}
            <a href="https://github.com/mongoryhq/mongory-spec" target="_blank" rel="noreferrer">
              mongory-spec
            </a>{" "}
            cross-language conformance fixtures (20 files · 677 assertions).
          </p>
        </div>

        <div className="spec-rules-grid">
          {SPEC_RULES.map((r) => (
            <div key={r.title} className="spec-rule-card">
              <h4>{r.title}</h4>
              <p>
                <InlineCodeText text={r.rule} />
              </p>
            </div>
          ))}
        </div>

        <div className="op-filter-bar" role="tablist" aria-label="Filter operators by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={cat === selectedCategory}
              className={`op-filter-btn ${cat === selectedCategory ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="op-table">
            <thead>
              <tr>
                <th>Operator</th>
                <th>Category</th>
                <th>Priority Cost</th>
                <th>Semantics</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              {filteredOps.map((op) => (
                <tr key={op.name}>
                  <td>
                    <code className="op-name-cell">{op.name}</code>
                  </td>
                  <td>
                    <span className="pill pill-muted">{op.category}</span>
                  </td>
                  <td className="mono-cell">{op.priority}</td>
                  <td>
                    <InlineCodeText text={op.summary} />
                  </td>
                  <td>
                    <code className="example-cell">
                      <HighlightedCode code={op.example} lang="js" />
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Benchmarks & Performance Summary */}
      <section id="benchmarks" className="hub-section">
        <div className="section-heading">
          <h2>Measured Benchmarks</h2>
          <p>
            Direct measurements on Apple M3 (macOS arm64) over 10,000-record in-memory datasets comparing{" "}
            <code>mongory-js@0.2.0</code> (Node v23.1.0 / Bun 1.3.14) and <code>mongory-go v0.4.0</code> (pure Go map
            queries). Note O(1) bucketed <code>$in</code> lookup keeps 500-element membership near constant time.
          </p>
        </div>

        <div className="table-wrap">
          <table className="bench-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Condition</th>
                <th>JS (Node 23)</th>
                <th>JS (Bun 1.3)</th>
                <th>Go (Maps)</th>
                <th>Go Heap Alloc</th>
              </tr>
            </thead>
            <tbody>
              {BENCHMARKS.map((row) => (
                <tr key={row.caseName}>
                  <td className="mono-cell">{row.caseName}</td>
                  <td>
                    <code>{row.description}</code>
                  </td>
                  <td className="mono-cell">{row.jsNodeNs} / rec</td>
                  <td className="mono-cell accent-cell">{row.jsBunNs} / rec</td>
                  <td className="mono-cell accent-cell">{row.goMapsNs} / rec</td>
                  <td>
                    <span className="pill pill-pass">{row.goAlloc}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-heading" style={{ marginTop: "2.25rem" }}>
          <h3>Peer Library Comparison</h3>
          <p>
            Reproducible head-to-head benchmarks against existing in-memory MongoDB-style query matchers in each
            ecosystem (Apple M3, macOS arm64).
          </p>
        </div>

        <div className="table-wrap">
          <table className="bench-table">
            <thead>
              <tr>
                <th>Language</th>
                <th>Peer Library</th>
                <th>Standard Queries</th>
                <th>500-Item <code>$in</code></th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {COMPETITOR_BENCHMARKS.map((row) => (
                <tr key={`${row.language}-${row.peerLib}`}>
                  <td>
                    <strong>{row.language}</strong>
                    <div className="mono-cell" style={{ fontSize: "0.78rem", opacity: 0.75 }}>
                      {row.mongoryPkg}
                    </div>
                  </td>
                  <td>
                    <code>{row.peerLib}</code>
                  </td>
                  <td>
                    <span className="pill pill-pass">{row.standardSpeedup}</span>
                  </td>
                  <td className="mono-cell accent-cell">{row.largeInSpeedup}</td>
                  <td>
                    {row.notes}{" "}
                    <a href={row.benchUrl} target="_blank" rel="noreferrer">
                      details ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-heading" style={{ marginTop: "2.25rem" }}>
          <h3>Code Footprint &amp; Runtime Memory</h3>
          <p>
            Non-empty production LOC (excluding tests) and runtime memory across import, compiled matcher retention, and
            10,000-record evaluation on Apple M3 (macOS arm64).
          </p>
        </div>

        <div className="table-wrap">
          <table className="bench-table">
            <thead>
              <tr>
                <th>Language</th>
                <th>Peer Library</th>
                <th>Code &amp; Deps</th>
                <th>Load RSS</th>
                <th>Compiled Retained</th>
                <th>Match Alloc (10k recs)</th>
              </tr>
            </thead>
            <tbody>
              {FOOTPRINT_MEMORY_BENCHMARKS.map((row) => (
                <tr key={`mem-${row.language}-${row.peerLib}`}>
                  <td>
                    <strong>{row.language}</strong>
                    <div className="mono-cell" style={{ fontSize: "0.78rem", opacity: 0.75 }}>
                      {row.mongoryPkg}
                    </div>
                  </td>
                  <td>
                    <code>{row.peerLib}</code>
                  </td>
                  <td>{row.footprint}</td>
                  <td className="mono-cell">{row.loadRss}</td>
                  <td className="mono-cell">{row.compiledRetained}</td>
                  <td>
                    <span className="mono-cell">{row.matchAlloc10k}</span>{" "}
                    <a href={row.benchUrl} target="_blank" rel="noreferrer">
                      details ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="bench-footnote">
          C-backed bindings (<code>mongory-py</code>, <code>mongory-rb</code>) allocate matcher ASTs and O(1) hash
          tables in native C <code>malloc</code> arenas, so measurements include macOS{" "}
          <code>malloc_zone_statistics</code> + RSS alongside VM allocators (<code>tracemalloc</code>,{" "}
          <code>GC.stat</code>). Per-matcher C arenas (~4.7–5.6 KB for simple queries) trade modest compile-time memory
          for near-zero match-time allocations and minimal GC pressure.
        </p>

        <p className="bench-footnote">
          Python (<code>mongory-py v0.2.1</code>, CPython 3.14): <code>simple</code> runs in <strong>86.8 ns/rec</strong>
          , <code>or</code> in <strong>123.3 ns/rec</strong>, and <code>large_in_500</code> in{" "}
          <strong>111.6 ns/rec</strong> (on par with or ahead of handwritten plain Python on structural filters, and{" "}
          <strong>9.2x–24.1x faster</strong> than <code>mongoquery</code>, <strong>2,191x–2,314x</strong> on 500-item{" "}
          <code>$in</code>).
          <br />
          Ruby (<code>mongory-rb v2.1.1</code>, Ruby 4.0.5, 100k records): <code>simple</code> runs in{" "}
          <strong>77.9 ns/rec</strong> vs <strong>63.1 ns/rec</strong> for plain Ruby <code>Array#count</code>, and{" "}
          <strong>31.1x–41.4x faster</strong> than <code>Mongoid::Matcher</code> (<strong>840.7x</strong> on 500-item{" "}
          <code>$in</code>) with zero external gem dependencies.
        </p>
      </section>
    </div>
  );
}
