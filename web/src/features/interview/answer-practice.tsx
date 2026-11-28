"use client";

import { Check, Mic, Square, Volume2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { playWord } from "@/features/library/speak";
import { speechSupport, useSpeechPractice } from "@/features/speaking/use-speech-practice";
import type { InterviewQuestion } from "@/lib/api/interview";
import { useI18n } from "@/lib/i18n/provider";
import { phrasesUsed } from "@/lib/speaking/compare";
import { cn } from "@/lib/utils";

/** Practise one interview question: answer out loud, see which key phrases you used, then compare with tips and a model answer. */
export function AnswerPractice({ question }: { question: InterviewQuestion }) {
  const { t } = useI18n();
  const { phase, heard, audioUrl, error, start, stop, reset } = useSpeechPractice();
  const [showTips, setShowTips] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showVi, setShowVi] = useState(false);
  const support = speechSupport();
  const used = heard ? phrasesUsed(heard, question.key_phrases) : null;

  return (
    <div className="space-y-6" data-testid="answer-practice">
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <p className="flex-1 font-display text-xl leading-snug sm:text-2xl">{question.question_en}</p>
          <Button variant="ghost" size="icon" aria-label={t("interview.playQuestion")} onClick={() => playWord(question.question_en, null)}><Volume2 aria-hidden /></Button>
        </div>
        <p className="text-muted-foreground">{question.question_vi}</p>
      </div>

      <section aria-label={t("interview.yourAnswer")} className="space-y-3 rounded-lg border p-4">
        <p className="font-display text-xs text-muted-foreground">{t("interview.yourAnswer")}</p>
        {phase === "idle" && <Button onClick={start}><Mic aria-hidden /> {t("interview.record")}</Button>}
        {phase === "listening" && (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="destructive" onClick={stop}><Square aria-hidden /> {t("say.stop")}</Button>
            <p role="status" className="text-sm text-muted-foreground">{t("interview.listening")}</p>
          </div>
        )}
        {phase === "done" && (
          <div className="space-y-3">
            {audioUrl && <audio src={audioUrl} controls aria-label={t("say.you")} className="h-9 w-full max-w-md" />}
            {heard ? <p className="text-sm">{t("say.heard", { text: heard })}</p> : <p className="text-sm text-muted-foreground">{support.recognise ? t("say.nothing") : t("say.shadow")}</p>}
            <Button variant="ghost" size="sm" onClick={reset}>{t("say.again")}</Button>
          </div>
        )}
        {error === "denied" && <p role="alert" className="text-sm text-destructive">{t("say.denied")}</p>}
        {error === "unsupported" && <p role="alert" className="text-sm text-muted-foreground">{t("say.unsupported")}</p>}

        <div className="space-y-1.5">
          <p className="text-sm font-medium">{t("interview.keyPhrases")}</p>
          <ul className="flex flex-wrap gap-2" data-testid="key-phrases">
            {(used ?? question.key_phrases.map((p) => ({ phrase: p, used: false }))).map((p) => (
              <li key={p.phrase} className={cn("inline-flex items-center gap-1 rounded border px-2 py-1 text-sm", p.used && "border-primary bg-primary/10 text-primary")}>
                {p.used && <Check className="size-3.5" aria-hidden />}{p.phrase}
                {used && <span className="sr-only">{p.used ? t("interview.used") : t("interview.notUsed")}</span>}
              </li>
            ))}
          </ul>
          {used && <p role="status" className="text-sm text-muted-foreground">{t("interview.usedCount", { n: used.filter((p) => p.used).length, total: used.length })}</p>}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" aria-expanded={showTips} onClick={() => setShowTips((v) => !v)}>{showTips ? t("interview.hideTips") : t("interview.showTips")}</Button>
        <Button variant="outline" aria-expanded={showAnswer} onClick={() => setShowAnswer((v) => !v)}>{showAnswer ? t("interview.hideAnswer") : t("interview.showAnswer")}</Button>
      </div>

      {showTips && (
        <section aria-label={t("interview.tips")} className="rounded-lg border border-primary/30 bg-primary/5 p-4">
          <p className="mb-1 font-display text-xs text-primary">{t("interview.tips")}</p>
          <p>{question.tips_vi}</p>
        </section>
      )}

      {showAnswer && (
        <section aria-label={t("interview.modelAnswer")} className="space-y-3 rounded-lg border p-4" data-testid="model-answer">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-xs text-muted-foreground">{t("interview.modelAnswer")}</p>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => playWord(question.answer_en, question.audio_url)}><Volume2 aria-hidden /> {t("interview.listen")}</Button>
              <Button variant="ghost" size="sm" aria-pressed={showVi} onClick={() => setShowVi((v) => !v)}>{t("scen.vi")}</Button>
            </div>
          </div>
          <p className="leading-relaxed"><Highlighted text={question.answer_en} phrases={question.key_phrases} /></p>
          {showVi && <p className="border-t pt-3 text-muted-foreground">{question.answer_vi}</p>}
        </section>
      )}
    </div>
  );
}

/** Marks the key phrases inside the model answer so learners notice them. */
function Highlighted({ text, phrases }: { text: string; phrases: string[] }) {
  const escaped = phrases.filter(Boolean).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (escaped.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        phrases.some((p) => p.toLowerCase() === part.toLowerCase()) ? <mark key={i} className="rounded bg-primary/15 px-0.5 text-foreground">{part}</mark> : <span key={i}>{part}</span>,
      )}
    </>
  );
}
