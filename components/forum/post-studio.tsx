"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Bold, Italic, Code, Quote, Image as ImageIcon,
  BarChart3, Thermometer, Timer, Globe, Plus, Trash2,
  FlaskConical, FileText, PenLine
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getStoredChannels } from "@/lib/forum-storage";

type PostTab = "text" | "recipe" | "poll";

interface BrewRecipeState {
  grindSize: string;
  waterTemp: string;
  brewTime: string;
  beanOrigin: string;
  dose: string;
  yield: string;
}

interface PollOptionState {
  id: string;
  label: string;
}

// ─── Text Format Toolbar ──────────────────────────────────────────────────────
function TextToolbar({ onFormat }: { onFormat: (tag: string) => void }) {
  return (
    <div className="flex items-center gap-1 border-b border-cream px-3 py-2">
      {[
        { icon: Bold, tag: "**bold**", label: "Bold" },
        { icon: Italic, tag: "_italic_", label: "Italic" },
        { icon: Code, tag: "`code`", label: "Code" },
        { icon: Quote, tag: "> quote", label: "Quote" },
      ].map(({ icon: Icon, tag, label }) => (
        <button
          key={label}
          onClick={() => onFormat(tag)}
          title={label}
          className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-cream hover:text-espresso transition-colors"
        >
          <Icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}

// ─── Brew Recipe Builder ──────────────────────────────────────────────────────
function RecipeBuilder({
  recipe,
  onChange,
}: {
  recipe: BrewRecipeState;
  onChange: (r: BrewRecipeState) => void;
}) {
  const fields: { key: keyof BrewRecipeState; label: string; placeholder: string; icon: React.ReactNode }[] = [
    { key: "beanOrigin", label: "Bean Origin", placeholder: "Ethiopia · Yirgacheffe · Natural", icon: <Globe className="h-3.5 w-3.5" /> },
    { key: "dose", label: "Dose", placeholder: "22 g", icon: <FlaskConical className="h-3.5 w-3.5" /> },
    { key: "yield", label: "Yield", placeholder: "360 mL", icon: <FlaskConical className="h-3.5 w-3.5" /> },
    { key: "grindSize", label: "Grind Size", placeholder: "Medium-fine · EK43 at 9.2", icon: <Code className="h-3.5 w-3.5" /> },
    { key: "waterTemp", label: "Water Temp", placeholder: "93 °C · low-mineral 50 ppm", icon: <Thermometer className="h-3.5 w-3.5" /> },
    { key: "brewTime", label: "Brew Time", placeholder: "3 min 20 sec · 4-pour bloom", icon: <Timer className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="rounded-xl border border-crema/30 bg-cream p-4">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-crema">☕ Brew Recipe Card</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fields.map(({ key, label, placeholder, icon }) => (
          <div key={key}>
            <label className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
              {icon} {label}
            </label>
            <input
              value={recipe[key]}
              onChange={(e) => onChange({ ...recipe, [key]: e.target.value })}
              placeholder={placeholder}
              className="w-full rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso placeholder-muted/60 outline-none focus:border-crema transition-colors"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Poll Builder ─────────────────────────────────────────────────────────────
function PollBuilder({
  question,
  options,
  onQuestionChange,
  onOptionsChange,
}: {
  question: string;
  options: PollOptionState[];
  onQuestionChange: (q: string) => void;
  onOptionsChange: (o: PollOptionState[]) => void;
}) {
  function addOption() {
    if (options.length >= 6) return;
    onOptionsChange([...options, { id: `opt-${Date.now()}`, label: "" }]);
  }

  function removeOption(id: string) {
    if (options.length <= 2) return;
    onOptionsChange(options.filter((o) => o.id !== id));
  }

  function updateOption(id: string, label: string) {
    onOptionsChange(options.map((o) => (o.id === id ? { ...o, label } : o)));
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Poll Question</label>
        <input
          value={question}
          onChange={(e) => onQuestionChange(e.target.value)}
          placeholder="e.g. Flat White vs. Cortado — which wins?"
          className="w-full rounded-lg border border-cream bg-milk px-3 py-2.5 text-sm text-espresso placeholder-muted/60 outline-none focus:border-crema transition-colors"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
          Options ({options.length}/6)
        </label>
        <div className="space-y-2">
          <AnimatePresence>
            {options.map((opt, i) => (
              <motion.div
                key={opt.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-2"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-bold text-crema">
                  {i + 1}
                </span>
                <input
                  value={opt.label}
                  onChange={(e) => updateOption(opt.id, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  className="flex-1 rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso placeholder-muted/60 outline-none focus:border-crema transition-colors"
                />
                <button
                  onClick={() => removeOption(opt.id)}
                  disabled={options.length <= 2}
                  className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-red-50 hover:text-red-500 disabled:opacity-30 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {options.length < 6 && (
          <button
            onClick={addOption}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-crema hover:text-roast"
          >
            <Plus className="h-3.5 w-3.5" /> Add option
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Drop Zone ────────────────────────────────────────────────────────────────
function MediaDropZone({ onFile }: { onFile: (name: string) => void }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) { setFileName(file.name); onFile(file.name); }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) { setFileName(file.name); onFile(file.name); }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-10 transition-colors",
        dragging ? "border-crema bg-cream" : "border-cream bg-milk hover:border-crema/50"
      )}
    >
      <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={handleChange} />
      <ImageIcon className={cn("h-8 w-8 transition-colors", dragging || fileName ? "text-crema" : "text-muted/60")} />
      {fileName ? (
        <p className="text-sm font-semibold text-espresso">{fileName}</p>
      ) : (
        <>
          <p className="text-sm font-semibold text-espresso">Drop your latte art or brew setup</p>
          <p className="text-xs text-muted">JPG, PNG, WEBP — drag & drop or click</p>
        </>
      )}
    </div>
  );
}

export interface PostSubmissionData {
  title: string;
  format: PostTab;
  body: string;
  channelId: string;
  channelLabel: string;
  recipe?: BrewRecipeState;
  poll?: {
    question: string;
    options: { id: string; label: string }[];
  };
}

export function PostStudio({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: PostSubmissionData) => void;
}) {
  const [tab, setTab] = useState<PostTab>("text");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [channel, setChannel] = useState("ch-brewing");

  // Recipe state
  const [recipe, setRecipe] = useState<BrewRecipeState>({
    grindSize: "", waterTemp: "", brewTime: "", beanOrigin: "", dose: "", yield: "",
  });

  // Poll state
  const [pollQ, setPollQ] = useState("");
  const [pollOptions, setPollOptions] = useState<PollOptionState[]>([
    { id: "o1", label: "" },
    { id: "o2", label: "" },
  ]);

  const tabs: { id: PostTab; label: string; icon: React.ReactNode }[] = [
    { id: "text", label: "Text / Discussion", icon: <FileText className="h-4 w-4" /> },
    { id: "recipe", label: "Media & Recipe", icon: <ImageIcon className="h-4 w-4" /> },
    { id: "poll", label: "Poll", icon: <BarChart3 className="h-4 w-4" /> },
  ];

  function handleFormat(tag: string) {
    setBody((prev) => prev + " " + tag);
  }

  const defaultStudioChannels = [
    { id: "ch-brewing", label: "☕ Brewing Methods", name: "Brewing Methods", icon: "☕" },
    { id: "ch-origins", label: "🌍 Bean Origins", name: "Bean Origins", icon: "🌍" },
    { id: "ch-latte-art", label: "🎨 Latte Art", name: "Latte Art", icon: "🎨" },
    { id: "ch-gear", label: "⚙️ Gear & Kit", name: "Gear & Kit", icon: "⚙️" },
    { id: "ch-cuppings", label: "🫖 Virtual Cuppings", name: "Virtual Cuppings", icon: "🫖" },
  ];

  const [channelsList, setChannelsList] = useState<any[]>(defaultStudioChannels);

  useEffect(() => {
    const stored = getStoredChannels();
    if (stored && stored.length > 0) {
      setChannelsList(stored.map(c => ({
        id: c.id,
        label: `${c.icon || "☕"} ${c.name}`,
        name: c.name,
        icon: c.icon,
      })));
    }
  }, []);

  const canSubmit = title.trim().length > 3;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-milk shadow-2xl sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream px-6 py-4">
          <div className="flex items-center gap-2">
            <PenLine className="h-5 w-5 text-crema" />
            <h2 className="font-display text-xl text-espresso">Draft a Roast</h2>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-cream hover:text-espresso">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Channel select */}
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Channel</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="w-full rounded-lg border border-cream bg-milk px-3 py-2 text-sm text-espresso outline-none focus:border-crema"
            >
              {channelsList.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>

          {/* Title */}
          <div className="mb-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your post a title…"
              className="w-full rounded-lg border border-cream bg-milk px-3 py-3 text-lg font-semibold text-espresso placeholder-muted/60 outline-none focus:border-crema transition-colors"
            />
          </div>

          {/* Tab switcher */}
          <div className="mb-4 flex gap-1 rounded-xl bg-cream p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
                  tab === t.id
                    ? "bg-espresso text-crema shadow-sm"
                    : "text-muted hover:text-espresso"
                )}
              >
                {t.icon}
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              {tab === "text" && (
                <div className="rounded-xl border border-cream bg-milk overflow-hidden">
                  <TextToolbar onFormat={handleFormat} />
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Share your thoughts, brewing experience, tasting notes…"
                    rows={8}
                    className="w-full resize-none bg-transparent px-4 py-3 text-sm text-espresso placeholder-muted outline-none"
                  />
                </div>
              )}

              {tab === "recipe" && (
                <div className="space-y-4">
                  <MediaDropZone onFile={() => {}} />
                  <RecipeBuilder recipe={recipe} onChange={setRecipe} />
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Add tasting notes or brewing context…"
                    rows={4}
                    className="w-full resize-none rounded-xl border border-cream bg-milk px-4 py-3 text-sm text-espresso placeholder-muted outline-none focus:border-crema transition-colors"
                  />
                </div>
              )}

              {tab === "poll" && (
                <PollBuilder
                  question={pollQ}
                  options={pollOptions}
                  onQuestionChange={setPollQ}
                  onOptionsChange={setPollOptions}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-cream px-6 py-4">
          <p className="text-xs text-muted">Be kind. Share knowledge. Lift the community.</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-md border border-cream px-4 py-2 text-sm font-semibold text-muted hover:bg-cream">
              Discard
            </button>
            <button
              disabled={!canSubmit}
              onClick={() => {
                const chObj = channelsList.find((c) => c.id === channel) || channelsList[0];
                onSubmit({
                  title,
                  format: tab,
                  body: tab === "poll" ? (pollQ ? `Poll: ${pollQ}` : "Cast your vote below!") : body,
                  channelId: chObj.id,
                  channelLabel: chObj.name || chObj.label.replace(/^[^a-zA-Z]+/, "").trim() || "Brewing Methods",
                  recipe: tab === "recipe" ? recipe : undefined,
                  poll: tab === "poll" ? {
                    question: pollQ || title,
                    options: pollOptions.filter((o) => o.label.trim().length > 0).map((o, i) => ({ id: `opt-${i+1}`, label: o.label.trim() || `Option ${i+1}` })),
                  } : undefined,
                });
                onClose();
              }}
              className="rounded-md bg-crema px-4 py-2 text-sm font-bold text-espresso disabled:opacity-40 hover:bg-roast hover:text-cream transition-colors"
            >
              Publish Post
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
