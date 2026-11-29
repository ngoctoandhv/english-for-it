// Declarative admin resources. The generic list/form components render these; no per-resource screens.
export type Option = { value: string; label: string };

export type FieldDef =
  | { kind: "text" | "textarea" | "number" | "lines"; name: string; label: string; required?: boolean; hint?: string }
  | { kind: "select"; name: string; label: string; options: Option[]; required?: boolean }
  | { kind: "remote-select"; name: string; label: string; source: string; labelKey: string }
  | { kind: "id-picker"; name: string; label: string; source: string; labelKey: string }
  | { kind: "list"; name: string; responseKey: string; label: string; itemLabel: string; fields: FieldDef[]; indexAs?: string };

export type ResourceConfig = {
  key: string;
  label: string;
  path: string;
  paramKey: string;
  columns: { label: string; value: (r: Record<string, unknown>) => string }[];
  fields: FieldDef[];
  hasAudio?: boolean;
  /** Records only come from learners; the admin triages them. */
  noCreate?: boolean;
};

const STATUS: Option[] = [
  { value: "draft", label: "Draft" },
  { value: "reviewed", label: "Reviewed" },
  { value: "published", label: "Published" },
];
const str = (v: unknown) => (v == null ? "" : String(v));

export const RESOURCES: ResourceConfig[] = [
  {
    key: "words",
    label: "Vocabulary",
    path: "words",
    paramKey: "word",
    hasAudio: true,
    columns: [
      { label: "Term", value: (r) => str(r.term) },
      { label: "Type", value: (r) => str(r.part_of_speech) },
      { label: "Meaning", value: (r) => str(r.meaning_vi) },
      { label: "Status", value: (r) => str(r.status) },
    ],
    fields: [
      { kind: "text", name: "term", label: "Term", required: true },
      { kind: "text", name: "ipa", label: "IPA", hint: "e.g. /kəˈmɪt/" },
      {
        kind: "select", name: "part_of_speech", label: "Part of speech", required: true,
        options: ["noun", "verb", "adjective", "adverb", "phrase"].map((v) => ({ value: v, label: v })),
      },
      { kind: "select", name: "cefr_level", label: "CEFR level", options: [{ value: "", label: "—" }, ...["a1", "a2", "b1", "b2"].map((v) => ({ value: v, label: v.toUpperCase() }))] },
      { kind: "text", name: "meaning_vi", label: "Vietnamese meaning", required: true },
      { kind: "textarea", name: "definition_en", label: "Simple English definition", required: true },
      { kind: "remote-select", name: "vocabulary_category_id", label: "Category", source: "categories", labelKey: "name" },
      { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
      {
        kind: "list", name: "vocabulary_examples", responseKey: "examples", label: "Examples", itemLabel: "example",
        fields: [
          { kind: "text", name: "sentence_en", label: "Sentence (English)", required: true },
          { kind: "text", name: "translation_vi", label: "Vietnamese translation", required: true },
        ],
      },
      {
        kind: "list", name: "vocabulary_collocations", responseKey: "collocations", label: "Collocations", itemLabel: "collocation",
        fields: [{ kind: "text", name: "phrase", label: "Phrase", required: true }],
      },
    ],
  },
  {
    key: "categories",
    label: "Categories",
    path: "categories",
    paramKey: "category",
    columns: [
      { label: "Name", value: (r) => str(r.name) },
      { label: "Slug", value: (r) => str(r.slug) },
    ],
    fields: [
      { kind: "text", name: "name", label: "Name", required: true },
      { kind: "text", name: "slug", label: "Slug", hint: "Leave empty to generate from the name" },
      { kind: "number", name: "position", label: "Position" },
    ],
  },
  {
    key: "collections",
    label: "Collections",
    path: "collections",
    paramKey: "collection",
    columns: [
      { label: "Title", value: (r) => str(r.title) },
      { label: "Words", value: (r) => str((r.word_ids as unknown[] | undefined)?.length ?? 0) },
      { label: "Status", value: (r) => str(r.status) },
    ],
    fields: [
      { kind: "text", name: "title", label: "Title", required: true },
      { kind: "text", name: "slug", label: "Slug" },
      { kind: "textarea", name: "description", label: "Description" },
      { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
      { kind: "number", name: "position", label: "Position" },
      { kind: "id-picker", name: "word_ids", label: "Words (in order)", source: "words", labelKey: "term" },
    ],
  },
];

RESOURCES.push({
  key: "listening",
  label: "Listening lessons",
  path: "listening",
  paramKey: "listening",
  hasAudio: true,
  columns: [
    { label: "Title", value: (r) => str(r.title) },
    { label: "Level", value: (r) => str(r.level) },
    { label: "Questions", value: (r) => str(r.questions_count) },
    { label: "Status", value: (r) => str(r.status) },
  ],
  fields: [
    { kind: "text", name: "title", label: "Title", required: true },
    { kind: "textarea", name: "description", label: "Description" },
    { kind: "select", name: "level", label: "Level", required: true, options: ["a1", "a2", "b1", "b2"].map((v) => ({ value: v, label: v.toUpperCase() })) },
    { kind: "textarea", name: "transcript_en", label: "Transcript (English)", required: true },
    { kind: "textarea", name: "transcript_vi", label: "Transcript (Vietnamese)" },
    { kind: "number", name: "duration_seconds", label: "Duration (seconds)" },
    { kind: "number", name: "position", label: "Position" },
    { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
    {
      kind: "list", name: "listening_questions", responseKey: "questions", label: "Questions", itemLabel: "question",
      fields: [
        { kind: "text", name: "prompt", label: "Question", required: true },
        { kind: "lines", name: "choices", label: "Choices (one per line)", hint: "At least two" },
        { kind: "number", name: "correct_index", label: "Correct choice number (0 = first line)" },
        { kind: "text", name: "explanation", label: "Explanation (optional)" },
      ],
    },
  ],
});

RESOURCES.push({
  key: "scenarios",
  label: "Scenarios",
  path: "scenarios",
  paramKey: "scenario",
  columns: [
    { label: "Title", value: (r) => str(r.title) },
    { label: "Level", value: (r) => str(r.level) },
    { label: "Lines", value: (r) => str(r.lines_count) },
    { label: "Status", value: (r) => str(r.status) },
  ],
  fields: [
    { kind: "text", name: "title", label: "Title", required: true },
    { kind: "text", name: "slug", label: "Slug" },
    { kind: "textarea", name: "description", label: "Description" },
    { kind: "textarea", name: "situation", label: "Situation (shown before the dialogue)" },
    { kind: "select", name: "level", label: "Level", required: true, options: ["a1", "a2", "b1", "b2"].map((v) => ({ value: v, label: v.toUpperCase() })) },
    { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
    { kind: "number", name: "position", label: "Position" },
    {
      kind: "list", name: "scenario_dialogues", responseKey: "dialogues", label: "Dialogue lines (in order)", itemLabel: "line", indexAs: "position",
      fields: [
        { kind: "text", name: "speaker", label: "Speaker", required: true },
        { kind: "select", name: "role", label: "Who says it", options: [{ value: "other", label: "Other person" }, { value: "you", label: "The learner (you)" }] },
        { kind: "textarea", name: "text_en", label: "English", required: true },
        { kind: "textarea", name: "text_vi", label: "Vietnamese" },
        { kind: "text", name: "tip", label: "Tip (shown for learner lines)" },
      ],
    },
  ],
});

RESOURCES.push({
  key: "phrases",
  label: "Phrases",
  path: "phrases",
  paramKey: "phrase",
  columns: [
    { label: "Text", value: (r) => str(r.text_en) },
    { label: "Category", value: (r) => str(r.category) },
    { label: "Status", value: (r) => str(r.status) },
  ],
  fields: [
    { kind: "select", name: "category", label: "Category", required: true, options: ["pr_feedback", "standup", "meeting", "incident", "email", "ask_help", "discuss_code", "tech_choice", "experience"].map((v) => ({ value: v, label: v })) },
    { kind: "textarea", name: "text_en", label: "English phrase", required: true },
    { kind: "textarea", name: "text_vi", label: "Vietnamese translation", required: true },
    { kind: "number", name: "position", label: "Position" },
    { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
  ],
  hasAudio: true,
});

RESOURCES.push({
  key: "reports",
  label: "Reports",
  path: "reports",
  paramKey: "report",
  noCreate: true,
  columns: [
    { label: "Target", value: (r) => str(r.target) },
    { label: "Message", value: (r) => str(r.message) },
    { label: "Reporter", value: (r) => str(r.reporter) },
    { label: "Status", value: (r) => str(r.status) },
  ],
  fields: [
    { kind: "select", name: "status", label: "Status", required: true, options: ["open", "resolved", "dismissed"].map((v) => ({ value: v, label: v })) },
  ],
});

RESOURCES.push({
  key: "units",
  label: "Path units",
  path: "units",
  paramKey: "unit",
  columns: [
    { label: "Title", value: (r) => str(r.title) },
    { label: "Level", value: (r) => str(r.level) },
    { label: "Steps", value: (r) => str(r.steps_count) },
    { label: "Status", value: (r) => str(r.status) },
  ],
  fields: [
    { kind: "text", name: "title", label: "Title", required: true },
    { kind: "text", name: "slug", label: "Slug" },
    { kind: "textarea", name: "description", label: "Description" },
    { kind: "select", name: "level", label: "Level", required: true, options: ["a1", "a2", "b1", "b2"].map((v) => ({ value: v, label: v.toUpperCase() })) },
    { kind: "lines", name: "audiences", label: "Audiences (one per line)", hint: "Roles: developer, qa, devops, analyst, manager. Goals: daily_work, interview, docs. Empty = everyone." },
    { kind: "lines", name: "steps", label: "Steps (one per line)", hint: "words:collection-slug, listening:lesson-id, scenario:scenario-slug, or quiz. Replaces all steps when saved." },
    { kind: "number", name: "position", label: "Position" },
    { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
  ],
});

RESOURCES.push({
  key: "interview",
  label: "Interview questions",
  path: "interview",
  paramKey: "question",
  hasAudio: true,
  columns: [
    { label: "Question", value: (r) => str(r.question_en) },
    { label: "Track", value: (r) => str(r.track) },
    { label: "Levels", value: (r) => ((r.seniorities as string[] | undefined) ?? []).join(", ") },
    { label: "Status", value: (r) => str(r.status) },
  ],
  fields: [
    { kind: "select", name: "track", label: "Track", required: true, options: ["general", "javascript", "react", "vue", "web", "database", "ruby", "api", "oop", "system_design"].map((v) => ({ value: v, label: v })) },
    { kind: "lines", name: "seniorities", label: "Levels (one per line)", hint: "intern, fresher, junior, senior" },
    { kind: "textarea", name: "question_en", label: "Question (English)", required: true },
    { kind: "textarea", name: "question_vi", label: "Question (Vietnamese)", required: true },
    { kind: "textarea", name: "tips_vi", label: "How to answer (Vietnamese)", required: true },
    { kind: "textarea", name: "answer_en", label: "Model answer (English)", required: true },
    { kind: "textarea", name: "answer_vi", label: "Model answer (Vietnamese)", required: true },
    { kind: "lines", name: "key_phrases", label: "Key phrases (one per line)", hint: "Each phrase should appear in the model answer." },
    { kind: "number", name: "position", label: "Position" },
    { kind: "select", name: "status", label: "Status", options: STATUS, required: true },
  ],
});

export const findResource = (key: string) => RESOURCES.find((r) => r.key === key);
