import React, { useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { EXAM_TAKERS, ORGANIZATION_BLUEPRINTS } from '../data/jobBlueprints';
import { ExamTakerId, OrganizationId } from '../types';

export const BlueprintsView: React.FC = () => {
  const [selectedOrgId, setSelectedOrgId] = useState<OrganizationId>('bangladesh-bank-it');
  const [selectedTakerId, setSelectedTakerId] = useState<ExamTakerId>('BUET');

  const activeOrg =
    ORGANIZATION_BLUEPRINTS.find((o) => o.id === selectedOrgId) ?? ORGANIZATION_BLUEPRINTS[0];
  const activeTaker = EXAM_TAKERS[selectedTakerId] ?? EXAM_TAKERS.BUET;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          9th-Grade Job &amp; Exam-Taker Guide
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Marks distribution and strategies for Bangladesh Bank, Petrobangla, NSI, Power Sector &amp; BPSC across BUET, IBA, BIBM, and BPSC.
        </p>
      </div>

      {/* Target Organization Selector */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {ORGANIZATION_BLUEPRINTS.map((org) => (
            <button
              key={org.id}
              onClick={() => setSelectedOrgId(org.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                selectedOrgId === org.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {org.shortName}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-medium text-teal-700">{activeOrg.grade}</span>
              <h2 className="text-lg font-semibold text-slate-900 mt-0.5">{activeOrg.name}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{activeOrg.posts.join(' • ')}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeOrg.primaryExamTakers.map((et) => (
                <span
                  key={et}
                  className={`rounded-md border px-2 py-0.5 text-xs font-medium ${EXAM_TAKERS[et]?.badgeColor}`}
                >
                  {et}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Prelims */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-semibold text-slate-900">
                  Preliminary ({activeOrg.preliminaryPattern.totalMarks} Marks)
                </h3>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {activeOrg.preliminaryPattern.durationMinutes}m
                </span>
              </div>
              <p className="text-xs text-amber-800">
                Negative: {activeOrg.preliminaryPattern.negativeMarking}
              </p>
              <div className="space-y-2">
                {activeOrg.preliminaryPattern.breakdown.map((b) => (
                  <div key={b.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700">{b.label}</span>
                      <span className="font-mono font-semibold text-slate-900">{b.marks}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{
                          width: `${Math.min(
                            100,
                            (b.marks / activeOrg.preliminaryPattern.totalMarks) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Written */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-semibold text-slate-900">
                  Written ({activeOrg.writtenPattern.totalMarks} Marks)
                </h3>
                <span className="text-slate-500">{activeOrg.writtenPattern.durationMinutes}m</span>
              </div>
              <div className="space-y-2">
                {activeOrg.writtenPattern.breakdown.map((w) => (
                  <div
                    key={w.label}
                    className="rounded-lg border border-slate-200 bg-white p-3 text-xs"
                  >
                    <div className="flex justify-between font-medium text-slate-900">
                      <span>{w.label}</span>
                      <span className="font-mono text-teal-700">{w.marks}</span>
                    </div>
                    <p className="mt-1 text-slate-500">{w.focus}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Strategy
            </h3>
            {activeOrg.winningStrategy.map((tip, i) => (
              <p key={i} className="flex items-start gap-2 text-xs text-slate-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Exam-Taker Profiles */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(['BUET', 'IBA', 'BIBM', 'BPSC'] as ExamTakerId[]).map((et) => (
            <button
              key={et}
              onClick={() => setSelectedTakerId(et)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                selectedTakerId === et
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {EXAM_TAKERS[et].name}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{activeTaker.fullName}</h3>
              <p className="text-xs text-slate-500">Medium: {activeTaker.languageMedium}</p>
            </div>
            <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
              Neg: -{activeTaker.typicalNegativeMark.toFixed(2)} / wrong
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h4 className="text-xs font-semibold text-slate-800">CSE Technical Focus</h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{activeTaker.cseFocus}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h4 className="text-xs font-semibold text-slate-800">Non-Dept Focus</h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {activeTaker.nonDeptFocus}
              </p>
            </div>
          </div>

          <ul className="space-y-1.5">
            {activeTaker.hallmarks.map((h, i) => (
              <li key={i} className="text-xs text-slate-700">
                <span className="font-mono font-semibold text-teal-700 mr-1.5">{i + 1}.</span>
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
