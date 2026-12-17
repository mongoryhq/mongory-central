import type {
  BenchmarkRow,
  CompetitorBenchmarkRow,
  FootprintMemoryRow,
  LanguageDoc,
  OperatorSpec,
} from "../types.js";

export const LANGUAGES: ReadonlyArray<LanguageDoc> = [
  {
    key: "js",
    name: "TypeScript / JS",
    pkg: "mongory-js",
    version: "v0.3.0",
    repoUrl: "https://github.com/mongoryhq/mongory-js",
    installCmd: "npm install mongory-js",
    runtime: "Browser, Node >= 20, Bun, Deno, Edge · 0 runtime deps · ESM + CJS + .d.ts",
    highlights: [
      "Callable `mongory(condition, options?)` & optional `Matcher<T>` generics — pass straight into `users.filter(...)`",
      "Plain `MatcherOptions` object (`maxDepth`, `maxNodes`, `converters`, `fields`, `fieldResolvers`, `operators`) + combinators (`and`/`or`/`nor`/`not`)",
      "Unified `explainTree()` & `traceTree()` AST (`camelCase`, lowercase `\"pass\" | \"fail\" | \"skip\"`) with JSON-safe snapshots",
      "Symmetric `number` / `bigint`, `Date`, `Uint8Array`, `__proto__` guard, 100% client-side in this Playground",
    ],
    code: `import mongory from "mongory-js";

const isEligible = mongory<User>({
  status: "active",
  age: { $gte: 18 },
  $or: [{ tags: "ts" }, { role: "admin" }],
});

const matched = users.filter(isEligible);
const { tree } = isEligible.traceTree(users[0]);`,
  },
  {
    key: "go",
    name: "Go",
    pkg: "github.com/mongoryhq/mongory-go",
    version: "v0.6.0",
    repoUrl: "https://github.com/mongoryhq/mongory-go",
    installCmd: "go get github.com/mongoryhq/mongory-go",
    runtime: "Pure Go 1.23+ · 0 external dependencies · concurrent-safe Matcher",
    highlights: [
      "Zero heap allocations (`0 B/op`, `0 allocs/op`) on map hot-paths, `Count`, and buffer-reusing `FilterInto`",
      "Drop `*mongory.Matcher` into JSON/YAML/SQL structs (`json.Unmarshaler`, `TextUnmarshaler`, `sql.Scanner`)",
      "Compact `mongory-go/q` builder, `WithStructSchema[T]` compile-time field checks, `PredicateFor` (`slices.*Func`), and streaming `FilterIter`",
      "Direct struct tag lookup (`mongory`/`bson`/`json`), compile-scoped `WithConverter`/`WithField`/`WithFieldResolver`/`WithOperator`, and `trace` JSON schema",
    ],
    code: `package main

import (
	"github.com/mongoryhq/mongory-go"
	"github.com/mongoryhq/mongory-go/q"
)

type Rule struct {
	When *mongory.Matcher \`json:"when"\` // json.Unmarshaler + sql.Scanner
}

func filterUsers(users []User) ([]User, *mongory.TraceNode) {
	m := mongory.MustCompile(q.And(
		q.Eq("status", "active"),
		q.Gte("age", 18),
		q.Or(q.Eq("tags", "go"), q.Eq("role", "admin")),
	), mongory.WithStructSchema[User]())

	matched := mongory.Filter(users, m)
	_, tree := m.TraceTree(&users[0])
	return matched, tree
}`,
  },
  {
    key: "py",
    name: "Python",
    pkg: "mongory",
    version: "v0.3.1",
    repoUrl: "https://github.com/mongoryhq/mongory-py",
    installCmd: "pip install mongory",
    runtime: "Python 3.10+ · CPython C-API over mongory-core (C99) · 0 runtime deps · .pyi stubs",
    highlights: [
      "Native C99 engine (`mongory-core`) with zero-dep Pydantic v2 `Matcher` field hook, `compile_json`, `@dataclass`, `SimpleNamespace`, and safe `attr_access=True`",
      "Optional `mongory.q` builder (`F.age >= 18`, `Q(...)`) + Pythonic `Matcher` protocols (`user in m`, `m1 & m2`, `m1 | m2`, `~m`, `filter(m, users)`)",
      "Reusable `mongory.Engine(...)` presets with `max_depth`/`max_nodes`, `converters`, `fields`, `field_resolvers` (`MISSING`), and `operators`",
      "Immune to Python's `bool <: int` trap (`True != 1`), unified `snake_case` `explain_tree()` / `trace_tree()`, and precompiled wheels",
    ],
    code: `import mongory
from mongory.q import F, Q

rule = (
    Q(status="active")
    & (F.age >= 18)
    & ((F.tags == "py") | (F.role == "admin"))
)

matcher = mongory.Matcher(rule, attr_access=True)
matched = [u for u in users if u in matcher]
ok, trace_tree = matcher.trace_tree(users[0])`,
  },
  {
    key: "rb",
    name: "Ruby",
    pkg: "mongory",
    version: "v2.2.1",
    repoUrl: "https://github.com/mongoryhq/mongory-rb",
    installCmd: "gem install mongory",
    runtime: "Ruby >= 2.6 · native C99 engine (mongory-core) · RBS types · custom Ruby matcher bridge",
    highlights: [
      "Chainable collection DSL (`where`, `any_of`, `nor`, lazy `limit`, dot-path `pluck`) + symbol operator sugar",
      "One-shot `Mongory.match?`, per-compile `max_depth:` / `max_nodes:`, and `Mongory.register` / `ClassExtension`",
      "Thread-safe `Mongory::Matcher` with `explain_str`/`trace_str`, CLI `explain`/`trace`, and unified `explain_tree`/`trace_tree`",
      "Precompiled multi-platform Ruby 2.6-4.0 native gems (Linux musl/glibc, macOS, Windows) with full `sig/mongory.rbs`",
    ],
    code: `require "mongory"

Mongory.register(Array)
Mongory.enable_symbol_snippets!

query = users.mongory
  .where(status: "active", :age.gte => 18)
  .any_of({ tags: "ruby" }, { role: "admin" })
  .limit(10)

names = query.pluck("profile.name")
plan  = query.explain_str
trees = query.trace_tree`,
  },
  {
    key: "core",
    name: "C99 Core",
    pkg: "mongory-core",
    version: "v0.5.0",
    repoUrl: "https://github.com/mongoryhq/mongory-core",
    installCmd: "cmake -S . -B build && cmake --build build",
    runtime: "Portable C99 / C++17-clean headers · 0 dependencies · arena pool & opt-in raw JSON adapter",
    highlights: [
      "Arena memory-pool architecture (`mongory_memory_pool`) with configurable chunk/total limits & OOM NULL-safety",
      "Per-compile `mongory_matcher_options` (`max_depth` / `max_nodes`), unified `snake_case` `explain_tree`/`trace_tree`, ASan/TSan + libFuzzer verified",
      "Opt-in `-DMONGORY_WITH_JSON=ON` exported as `mongory-core::json` (6.3x faster than eager conversion) + CMake/pkg-config install",
      "Shared C99 foundation backing both `mongory-py` (CPython C-API) and `mongory-rb` v2 native C extensions",
    ],
    code: `#include <mongory-core.h>

mongory_memory_pool *pool = mongory_memory_pool_new();
mongory_value *query = MG_TABLE_WRAP(pool, 2,
  "status", mongory_value_wrap_s(pool, "active"),
  "age", MG_TABLE_WRAP(pool, 1, "$gte", mongory_value_wrap_i(pool, 18))
);
mongory_matcher_options opts = mongory_matcher_options_default();
mongory_matcher *m = mongory_matcher_new_with_options(pool, query, NULL, &opts);
bool ok = mongory_matcher_match(m, doc);
pool->free(pool);`,
  },
];

export const OPERATORS: ReadonlyArray<OperatorSpec> = [
  { name: "$eq", category: "Compare", priority: "1", summary: "Deep structural & cross-numeric equality (also matches array elements). `$eq: null` matches explicit `null` or a missing key.", example: `{ age: { $eq: 18 } }` },
  { name: "$ne", category: "Compare", priority: "1", summary: "Strict negation of `$eq` including array element exclusion. `$ne: null` negates `$eq: null` over the whole path.", example: `{ status: { $ne: "banned" } }` },
  { name: "$gt", category: "Compare", priority: "3", summary: "Strictly greater than for widened numbers, strings, or Dates; incompatible types return `false`.", example: `{ total: { $gt: 99.5 } }` },
  { name: "$gte", category: "Compare", priority: "3", summary: "Greater than or equal to (with implicit element check on arrays).", example: `{ age: { $gte: 18 } }` },
  { name: "$lt", category: "Compare", priority: "3", summary: "Strictly less than.", example: `{ retries: { $lt: 3 } }` },
  { name: "$lte", category: "Compare", priority: "3", summary: "Less than or equal to.", example: `{ priority: { $lte: 5 } }` },
  { name: "$in", category: "Inclusion", priority: "2–3+", summary: "Matches scalar inclusion or array intersection; upgrades automatically to O(1) type-bucketed hash Set for >= 16 items.", example: `{ tier: { $in: ["vip", "gold"] } }` },
  { name: "$nin", category: "Inclusion", priority: "2–3+", summary: "Negated `$in` (rejects scalar match or any overlapping array element).", example: `{ region: { $nin: ["blocked", "test"] } }` },
  { name: "$exists", category: "Existence", priority: "2", summary: "Distinguishes present keys (including `null` / `false`) from `MISSING` absent keys.", example: `{ deletedAt: { $exists: false } }` },
  { name: "$present", category: "Existence", priority: "2", summary: "True iff value exists and is non-null, non-false, and non-empty string/array/object.", example: `{ payload: { $present: true } }` },
  { name: "$and", category: "Composite", priority: "1 + sum", summary: "Short-circuits on first `FAIL`; empty `$and: []` matches everything. Flattens and sorts branches by priority.", example: `{ $and: [{ active: true }, { age: { $gte: 18 } }] }` },
  { name: "$or", category: "Composite", priority: "1 + sum", summary: "Short-circuits on first `PASS`; empty `$or: []` matches nothing (`fail-closed`).", example: `{ $or: [{ role: "admin" }, { owner: true }] }` },
  { name: "$nor", category: "Composite", priority: "1 + sum", summary: "Matches when no branch matches; short-circuits on first `PASS`. Empty `$nor: []` matches everything.", example: `{ $nor: [{ status: "banned" }, { age: { $lt: 13 } }] }` },
  { name: "$not", category: "Composite", priority: "1 + inner", summary: "Inverts inner condition outcome (literal or sub-document).", example: `{ suspended: { $not: true } }` },
  { name: "$elemMatch", category: "Array", priority: "4 + inner", summary: "Requires at least one array element to satisfy all grouped sub-conditions; short-circuits on first matching element.", example: `{ items: { $elemMatch: { inStock: true, qty: { $gte: 2 } } } }` },
  { name: "$every", category: "Array", priority: "4 + inner", summary: "Requires non-empty array where every element satisfies all conditions; short-circuits on first failure.", example: `{ scores: { $every: { $gte: 60 } } }` },
  { name: "$size", category: "Array", priority: "2 + inner", summary: "Checks array length against an exact integer or nested matcher (`{ $size: { $gte: 2 } }`).", example: `{ tags: { $size: { $gte: 1, $lte: 4 } } }` },
  { name: "$regex", category: "Regex", priority: "8 (higher cost)", summary: "Stateless pattern match in common subset (RE2/PCRE2/Oniguruma/ECMA-262) with optional sibling `$options` (`i`, `m`, `s`).", example: `{ email: { $regex: "^ann@", $options: "i" } }` },
];

export const SPEC_RULES: ReadonlyArray<{ title: string; rule: string }> = [
  {
    title: "Missing Key vs null",
    rule: "`{ a: null }`, `{ a: { $eq: null } }`, and `$in: [null]` match both `{}` and `{ a: null }`; `$ne: null` and `$nin` with `null` negate that over the whole path.",
  },
  {
    title: "MongoDB Implicit Array Matching",
    rule: "`{ tags: \"ts\" }` matches arrays containing `\"ts\"`; `{ items: { a: 1, b: 2 } }` compiles an implicit `$elemMatch` so one element satisfies both.",
  },
  {
    title: "Canonical Index Keys & Escaped Dots",
    rule: "`\"tags.0\"` and `\"tags.-1\"` index arrays, while `\"01\"` and `\"-0\"` look up sub-fields; `\\.` preserves literal dot keys.",
  },
  {
    title: "Priority-Ordered Execution",
    rule: "Branches reorder automatically by cost (`$eq` -> `$exists`/`$in` -> `$gte` -> `$elemMatch` -> `$regex`), short-circuiting expensive checks on failure.",
  },
  {
    title: "Common Cross-Engine Regex Subset",
    rule: "Only `i`, `m`, `s` `$options` are valid; unknown `$` operators or misplaced `$options` fail fast at compile time.",
  },
];

export const BENCHMARKS: ReadonlyArray<BenchmarkRow> = [
  { caseName: "simple", description: "{ age: { $gte: 18 } }", jsNodeNs: "18.7 ns", jsBunNs: "7.8 ns", goMapsNs: "25.12 ns", goAlloc: "0 allocs/op" },
  { caseName: "or", description: "$or(age >= 18, status == active)", jsNodeNs: "43.0 ns", jsBunNs: "17.5 ns", goMapsNs: "39.86 ns", goAlloc: "0 allocs/op" },
  { caseName: "nested_and", description: "profile.city + status + age < 40", jsNodeNs: "54.6 ns", jsBunNs: "21.6 ns", goMapsNs: "42.52 ns", goAlloc: "0 allocs/op" },
  { caseName: "in_array_field", description: "tags $in [go, rust]", jsNodeNs: "39.0 ns", jsBunNs: "15.3 ns", goMapsNs: "45.20 ns", goAlloc: "0 allocs/op" },
  { caseName: "large_in_500", description: "name $in [500 items] (Set lookup)", jsNodeNs: "41.9 ns", jsBunNs: "16.1 ns", goMapsNs: "28.13 ns", goAlloc: "0 allocs/op" },
  { caseName: "regex", description: "name $regex ^user[a-f]$", jsNodeNs: "39.7 ns", jsBunNs: "17.3 ns", goMapsNs: "44.37 ns", goAlloc: "0 allocs/op" },
];

export const COMPETITOR_BENCHMARKS: ReadonlyArray<CompetitorBenchmarkRow> = [
  {
    language: "TypeScript / JS",
    mongoryPkg: "mongory-js v0.2.0",
    peerLib: "sift (^17.1.4)",
    standardSpeedup: "1.5x–6.9x faster",
    largeInSpeedup: "255x–353x faster",
    notes: "Node 23, mono & poly datasets; 0 deps",
    benchUrl: "https://github.com/mongoryhq/mongory-js/blob/main/docs/performance.md",
  },
  {
    language: "TypeScript / JS",
    mongoryPkg: "mongory-js v0.2.0",
    peerLib: "mingo (^7.2.7)",
    standardSpeedup: "2.6x–5.8x faster",
    largeInSpeedup: "203x–282x faster",
    notes: "Node 23, mono & poly datasets; 0 deps",
    benchUrl: "https://github.com/mongoryhq/mongory-js/blob/main/docs/performance.md",
  },
  {
    language: "Go",
    mongoryPkg: "mongory-go v0.4.0",
    peerLib: "256dpi/lungo/mongokit (v0.4.0)",
    standardSpeedup: "1.14x–2.44x faster",
    largeInSpeedup: "87.9x faster",
    notes: "0 allocs/op vs 10k–16k allocs/op",
    benchUrl: "https://github.com/mongoryhq/mongory-go/blob/main/docs/performance.md",
  },
  {
    language: "Go",
    mongoryPkg: "mongory-go v0.4.0",
    peerLib: "SierraSoftworks/connor (v1.0.2)",
    standardSpeedup: "3.55x–5.34x faster",
    largeInSpeedup: "172.5x faster",
    notes: "0 allocs/op vs 10k–21k allocs/op",
    benchUrl: "https://github.com/mongoryhq/mongory-go/blob/main/docs/performance.md",
  },
  {
    language: "Python",
    mongoryPkg: "mongory v0.2.1",
    peerLib: "mongoquery (1.4.3)",
    standardSpeedup: "9.2x–24.1x faster",
    largeInSpeedup: "2,191x–2,314x faster",
    notes: "CPython 3.14; 1.25x–2.82x vs defensive pure Python",
    benchUrl: "https://github.com/mongoryhq/mongory-py/blob/main/docs/performance.md",
  },
  {
    language: "Ruby",
    mongoryPkg: "mongory v2.1.1",
    peerLib: "Mongoid::Matcher (mongoid 9.1.2)",
    standardSpeedup: "31.1x–41.4x faster",
    largeInSpeedup: "840.7x faster",
    notes: "Ruby 4.0.5, 100k records; simple on par with plain Ruby (77.9 vs 63.1 ns/rec)",
    benchUrl: "https://github.com/mongoryhq/mongory-rb/blob/main/docs/performance.md",
  },
];

export const FOOTPRINT_MEMORY_BENCHMARKS: ReadonlyArray<FootprintMemoryRow> = [
  {
    language: "TypeScript / JS",
    mongoryPkg: "mongory-js v0.2.0",
    peerLib: "sift (17.1.4)",
    footprint: "4.2k LOC (21.6 KB gz, 0 deps) vs 1.0k LOC (3.3 KB min+gz, 0 deps)",
    loadRss: "+6.8 MiB vs +2.8 MiB",
    compiledRetained: "834 B–15.0 KB vs 1.1 KB–64.9 KB (4.3x smaller on large $in)",
    matchAlloc10k: "0.3–5.5 KiB vs 0.3–938 KiB (in_array)",
    benchUrl: "https://github.com/mongoryhq/mongory-js/blob/main/docs/performance.md#code-footprint--runtime-memory",
  },
  {
    language: "TypeScript / JS",
    mongoryPkg: "mongory-js v0.2.0",
    peerLib: "mingo (7.2.7)",
    footprint: "4.2k LOC (0 deps) vs 1.6k matcher / 8.7k full LOC (33.3 KB min+gz)",
    loadRss: "+6.8 MiB vs +5.3 MiB (/query) / +32.0 MiB (full)",
    compiledRetained: "834 B–15.0 KB vs 3.3 KB–7.2 KB",
    matchAlloc10k: "0.3–5.5 KiB vs 1.2–4.2 MiB (200x–1,000x less)",
    benchUrl: "https://github.com/mongoryhq/mongory-js/blob/main/docs/performance.md#code-footprint--runtime-memory",
  },
  {
    language: "Go",
    mongoryPkg: "mongory-go v0.4.0",
    peerLib: "lungo/mongokit (v0.4.0)",
    footprint: "5.1k LOC (0 deps) vs 5.6k LOC (mongokit+bsonkit) / 11.4k full + mongo-driver",
    loadRss: "Static binary (no runtime load)",
    compiledRetained: "640 B–36.3 KB vs 111 B–8.3 KB BSON filter (+296 B/rec dataset conv)",
    matchAlloc10k: "0 B / 0 allocs vs 240–381 KB / 10k–15.9k allocs",
    benchUrl: "https://github.com/mongoryhq/mongory-go/blob/main/docs/performance.md#code-footprint--runtime-memory",
  },
  {
    language: "Go",
    mongoryPkg: "mongory-go v0.4.0",
    peerLib: "connor (v1.0.2)",
    footprint: "5.1k LOC (0 deps) vs 543 LOC (0 deps, no $regex/dot-path/array $in)",
    loadRss: "Static binary (no runtime load)",
    compiledRetained: "640 B–36.3 KB vs 0 B (interpreted)",
    matchAlloc10k: "0 B / 0 allocs vs 160–339 KB / 10k–21.2k allocs",
    benchUrl: "https://github.com/mongoryhq/mongory-go/blob/main/docs/performance.md#code-footprint--runtime-memory",
  },
  {
    language: "Python",
    mongoryPkg: "mongory v0.2.1",
    peerLib: "mongoquery (1.4.3)",
    footprint: "1.95k binding + 7.3k C99 (136 KB .so, 0 deps) vs 327 LOC + six",
    loadRss: "+2.9 MiB vs +0.2 MiB",
    compiledRetained: "5.6 KB–142 KB (C arena) vs ~64–92 B (uncompiled dict)",
    matchAlloc10k: "0.5–1.6 KiB Py peak (0 C leak) vs 2.3–3.7 KiB Py peak",
    benchUrl: "https://github.com/mongoryhq/mongory-py/blob/main/docs/performance.md#code-footprint--runtime-memory",
  },
  {
    language: "Ruby",
    mongoryPkg: "mongory v2.1.1",
    peerLib: "Mongoid::Matcher (9.1.3)",
    footprint: "2.4k binding + 7.3k C99 (142 KB .bundle, 0 deps) vs 1.7k matcher / 40.9k gem / 245k (19 gems)",
    loadRss: "+0.8 MiB vs +47.3 MiB (+91k slots)",
    compiledRetained: "4.7 KB–137 KB (C arena) vs 0 B (+120k slots / +2.3 MiB Doc wrap for 10k recs)",
    matchAlloc10k: "2–7 objs (0 C alloc) vs 113k–4.80M objs (up to +10.2 MiB malloc)",
    benchUrl: "https://github.com/mongoryhq/mongory-rb/blob/main/docs/performance.md#code-footprint--runtime-memory",
  },
];
