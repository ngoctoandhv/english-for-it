"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { SectionTitle } from "@/components/layout/section-title";
import { Split } from "@/components/layout/split";
import { errorMessage } from "@/lib/api/errors";
import { getInterviewQuestions, SENIORITIES, TRACK_GROUPS, type InterviewQuestion } from "@/lib/api/interview";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import { AnswerPractice } from "./answer-practice";

const chip = "min-h-10 shrink-0 rounded-lg border bg-card px-3 text-sm hover:border-foreground/40";
const chipOn = "border-primary bg-accent text-accent-foreground";

function Hub() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const seniority = params.get("level") ?? "";
  const track = params.get("track") ?? "";
  const selected = params.get("q");
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getInterviewQuestions({ track, seniority }).then((q) => !cancelled && setQuestions(q), (e) => !cancelled && setError(errorMessage(e, t)));
    return () => {
      cancelled = true;
    };
  }, [track, seniority, t]);

  function go(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    router.replace(`/interview?${next}`, { scroll: false });
  }

  const current = questions?.find((q) => q.slug === selected) ?? questions?.[0] ?? null;

  return (
    <AppShell>
      <h1 className="mb-3 text-3xl sm:text-4xl">{t("interview.title")}</h1>
      <p className="mb-6 max-w-prose text-muted-foreground">{t("interview.sub")}</p>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t("interview.level")}>
        <button type="button" aria-pressed={!seniority} onClick={() => go({ level: null, q: null })} className={cn(chip, !seniority && chipOn)}>{t("interview.allLevels")}</button>
        {SENIORITIES.map((s) => (
          <button key={s} type="button" aria-pressed={seniority === s} onClick={() => go({ level: s, q: null })} className={cn(chip, seniority === s && chipOn)}>{t(`interview.seniority.${s}`)}</button>
        ))}
      </div>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={t("interview.track")}>
        <button type="button" aria-pressed={!track} onClick={() => go({ track: null, q: null })} className={cn(chip, !track && chipOn)}>{t("interview.allTracks")}</button>
        {TRACK_GROUPS.map((g) => (
          <span key={g.key} className="contents">
            <button type="button" aria-pressed={track === g.key} onClick={() => go({ track: g.key, q: null })} className={cn(chip, track === g.key && chipOn)}>{t(`interview.group.${g.key}`)}</button>
            {g.tracks.length > 1 && g.tracks.map((tr) => (
              <button key={tr} type="button" aria-pressed={track === tr} onClick={() => go({ track: tr, q: null })} className={cn(chip, "text-muted-foreground", track === tr && chipOn)}>{t(`interview.track.${tr}`)}</button>
            ))}
          </span>
        ))}
      </div>

      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!questions && !error && <p className="text-muted-foreground">{t("common.loading")}</p>}
      {questions && questions.length === 0 && <p className="text-muted-foreground">{t("interview.none")}</p>}

      {questions && current && (
        <Split aside={<AnswerPractice key={current.slug} question={current} />}>
          <section aria-labelledby="questions">
            <SectionTitle id="questions">{t("interview.questions", { n: questions.length })}</SectionTitle>
            <ol className="divide-y border-y" data-testid="question-list">
              {questions.map((q, i) => (
                <li key={q.slug}>
                  <button type="button" onClick={() => go({ q: q.slug })} aria-current={q.slug === current.slug ? "true" : undefined}
                    className={cn("grid w-full grid-cols-[2rem_1fr] gap-2 px-2 py-3 text-left hover:bg-muted/50", q.slug === current.slug && "bg-accent text-accent-foreground")}>
                    <span className="tnum font-display text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0">
                      <span className="block">{q.question_en}</span>
                      <span className="block text-xs text-muted-foreground">
                        {t(`interview.track.${q.track}`)} · {q.seniorities.map((s) => t(`interview.seniority.${s}`)).join(", ")}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              {t("interview.pathHint")} <Link href="/path" className="text-primary underline underline-offset-4">{t("nav.path")}</Link>
            </p>
          </section>
        </Split>
      )}
    </AppShell>
  );
}

export function InterviewHub() {
  return <Suspense><Hub /></Suspense>;
}
