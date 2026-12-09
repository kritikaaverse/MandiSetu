import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Play,
  Server,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import auditSnapshotRaw from '../../data/generated/audit-report.json';
import { useTranslation } from '../../hooks/useTranslation';
import { fetchApiHealth, type ApiHealthStatus } from '../../services/api/apiClient';
import { runLiveBrowserTests } from '../../services/testing/browserTestRunner';
import type { AuditCheckStatus, BrowserTestSuiteRun, CliAuditSnapshot } from '../../types';

const auditSnapshot = auditSnapshotRaw as CliAuditSnapshot;

function StatusBadge({ status }: { status: AuditCheckStatus }) {
  const { t } = useTranslation();
  const styles: Record<AuditCheckStatus, string> = {
    pass: 'bg-[#DCFCE7] text-[#14532D]',
    warn: 'bg-amber-100 text-amber-900',
    fail: 'bg-rose-100 text-rose-900',
    not_assessed: 'bg-stone-100 text-stone-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${styles[status]}`}
    >
      {t(`testingLab.statusLabels.${status}`)}
    </span>
  );
}

export function TestingLabPage() {
  const { t } = useTranslation();
  const [liveRun, setLiveRun] = useState<BrowserTestSuiteRun | null>(null);
  const [apiHealth, setApiHealth] = useState<ApiHealthStatus | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRunLiveTests = async () => {
    setIsRunning(true);
    try {
      const [outcome, health] = await Promise.all([runLiveBrowserTests(), fetchApiHealth()]);
      setLiveRun(outcome);
      setApiHealth(health);
    } finally {
      setIsRunning(false);
    }
  };

  const baselineScore = auditSnapshot.initialBaseline?.totalScore ?? auditSnapshot.totalScore;
  const finalScore = auditSnapshot.totalScore;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0F3D24] text-white">
            <FlaskConical className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
              {t('testingLab.title')}
            </h1>
            <p className="mt-1 text-sm text-[#4B5563]">{t('testingLab.subtitle')}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunLiveTests}
          disabled={isRunning}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#14532D] disabled:opacity-60"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {isRunning ? t('testingLab.runningTests') : t('testingLab.runAllTests')}
        </button>
      </div>

      <div
        role="note"
        className="rounded-xl border border-[#D5CEBE] bg-[#EDE8DC]/70 px-4 py-3 text-sm text-[#1E2522]"
      >
        {t('testingLab.distinctionNote')}
      </div>

      {/* Weighted Audit Score Comparison */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F3D24]">
              {t('testingLab.scoreSummaryTitle')}
            </h2>
            <p className="text-xs text-[#4B5563]">
              Generated at: {auditSnapshot.generatedAt} • Stage: {auditSnapshot.commitStage}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] px-4 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase text-[#4B5563]">
                {t('testingLab.initialScoreLabel')}
              </p>
              <p className="font-mono-num text-2xl font-extrabold text-[#1E2522]">
                {baselineScore}/{auditSnapshot.maxScore}
              </p>
            </div>
            <div className="rounded-xl border border-[#15803D]/30 bg-[#ECFDF5] px-4 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase text-[#0F3D24]">
                {t('testingLab.finalScoreLabel')}
              </p>
              <p className="font-mono-num text-2xl font-extrabold text-[#0F3D24]">
                {finalScore}/{auditSnapshot.maxScore}
              </p>
            </div>
          </div>
        </div>

        {auditSnapshot.categories.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {auditSnapshot.categories.map((cat) => (
              <div key={cat.id} className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1E2522]">{cat.label}</span>
                  <span className="font-mono-num text-sm font-extrabold text-[#0F3D24]">
                    {cat.score}/{cat.maxScore}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2DDD0]">
                  <div
                    className="h-full bg-[#15803D]"
                    style={{ width: `${Math.round((cat.score / cat.maxScore) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Live Browser Executable Test Runner */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F3D24]">
            <Activity className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
            {t('testingLab.liveTestsTitle')}
          </h2>
          {liveRun && (
            <div className="flex flex-wrap items-center gap-3">
              {apiHealth && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    apiHealth.reachable
                      ? 'bg-[#DCFCE7] text-[#14532D]'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  <Server className="h-3.5 w-3.5" aria-hidden="true" />
                  {apiHealth.reachable
                    ? apiHealth.liveFeedConfigured
                      ? t('common.liveApiBadge')
                      : t('common.apiConnected')
                    : t('common.apiOfflineFallback')}
                </span>
              )}
              <span className="font-mono-num text-xs font-semibold text-[#4B5563]">
                {t('testingLab.duration')}: {liveRun.durationMs} ms
              </span>
            </div>
          )}
        </div>

        {!liveRun ? (
          <p className="mt-3 text-sm text-[#4B5563]">
            Click <strong>{t('testingLab.runAllTests')}</strong> above to execute real runtime
            assertions across translation parity, Mandi Explorer filtering, Profit Calculator math &
            validation, XSS sanitization, LocalStorage persistence, and active DOM landmarks.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-[#FAF9F5] p-3 text-center">
                <p className="text-xs text-[#4B5563]">{t('testingLab.totalTests')}</p>
                <p className="font-mono-num text-xl font-bold">{liveRun.total}</p>
              </div>
              <div className="rounded-xl bg-[#ECFDF5] p-3 text-center">
                <p className="text-xs text-[#0F3D24]">{t('testingLab.passedTests')}</p>
                <p className="font-mono-num text-xl font-bold text-[#15803D]">{liveRun.passed}</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 text-center">
                <p className="text-xs text-rose-800">{t('testingLab.failedTests')}</p>
                <p className="font-mono-num text-xl font-bold text-rose-700">{liveRun.failed}</p>
              </div>
              <div className="rounded-xl bg-stone-100 p-3 text-center">
                <p className="text-xs text-stone-700">{t('testingLab.skippedTests')}</p>
                <p className="font-mono-num text-xl font-bold">{liveRun.skipped}</p>
              </div>
            </div>

            <div className="divide-y divide-[#EDE8DC] rounded-xl border border-[#E2DDD0]">
              {liveRun.results.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div className="flex items-start gap-2.5">
                    {item.status === 'passed' ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-[#1E2522]">
                        <span className="text-xs font-bold uppercase text-[#4B5563]">
                          [{item.suite}]{' '}
                        </span>
                        {item.name}
                      </p>
                      {item.errorMessage && (
                        <p className="mt-0.5 text-xs text-rose-700">{item.errorMessage}</p>
                      )}
                    </div>
                  </div>
                  <span className="font-mono-num text-xs text-[#4B5563]">
                    {item.assertions} assertions • {item.durationMs} ms
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* CLI Vitest + Toolchain Snapshot */}
      <Card>
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F3D24]">
          <ShieldCheck className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
          {t('testingLab.cliVitestTitle')}
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3.5">
            <p className="text-xs text-[#4B5563]">Vitest Suite</p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#0F3D24]">
              {auditSnapshot.vitest.executed
                ? `${auditSnapshot.vitest.passed}/${auditSnapshot.vitest.total} passed`
                : 'Not Run'}
            </p>
            <p className="text-xs text-[#4B5563]">
              {auditSnapshot.vitest.testFiles} files • {auditSnapshot.vitest.durationMs} ms
            </p>
          </div>

          <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3.5">
            <p className="text-xs text-[#4B5563]">TypeScript & ESLint</p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#0F3D24]">
              {auditSnapshot.typecheck.errorCount} TS / {auditSnapshot.eslint.errorCount} Lint err
            </p>
            <p className="text-xs text-[#4B5563]">
              {auditSnapshot.eslint.warningCount} ESLint warnings
            </p>
          </div>

          <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3.5">
            <p className="text-xs text-[#4B5563]">npm audit</p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#1E2522]">
              {auditSnapshot.npmAudit.critical} crit / {auditSnapshot.npmAudit.high} high
            </p>
            <p className="text-xs text-[#4B5563]">
              {auditSnapshot.npmAudit.moderate} moderate / {auditSnapshot.npmAudit.low} low
            </p>
          </div>

          <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3.5">
            <p className="text-xs text-[#4B5563]">Production Build (dist)</p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#0F3D24]">
              {auditSnapshot.build.executed ? `${auditSnapshot.build.totalDistKb} KB` : 'Not Run'}
            </p>
            <p className="text-xs text-[#4B5563]">
              Largest chunk: {auditSnapshot.build.largestChunkKb} KB
            </p>
          </div>
        </div>
      </Card>

      {/* Six-Pillar Audit Checks */}
      {auditSnapshot.categories.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#0F3D24]">
            {t('testingLab.auditCategoriesTitle')}
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {auditSnapshot.categories.map((category) => (
              <Card key={category.id}>
                <div className="flex items-center justify-between border-b border-[#EDE8DC] pb-3">
                  <h3 className="text-base font-bold text-[#0F3D24]">{category.label}</h3>
                  <span className="font-mono-num text-sm font-extrabold text-[#15803D]">
                    {category.score}/{category.maxScore}
                  </span>
                </div>
                <ul className="mt-3 space-y-3">
                  {category.checks.map((chk) => (
                    <li key={chk.id} className="rounded-xl bg-[#FAF9F5] p-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[#1E2522]">{chk.title}</span>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-mono-num text-xs font-semibold text-[#4B5563]">
                            {chk.pointsAwarded}/{chk.maxPoints}
                          </span>
                          <StatusBadge status={chk.status} />
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-[#4B5563]">{chk.evidence}</p>
                      {chk.recommendation && (
                        <p className="mt-1 text-xs font-medium text-amber-800">
                          Recommendation: {chk.recommendation}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Initial Findings & Frontend Limitations */}
      <div className="grid gap-6 lg:grid-cols-2">
        {auditSnapshot.initialBaseline && (
          <Card>
            <h2 className="text-lg font-bold text-[#0F3D24]">
              {t('testingLab.initialFindingsTitle')}
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#1E2522]">
              {auditSnapshot.initialBaseline.findings.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Card>
        )}

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F3D24]">
            <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
            {t('testingLab.limitationsTitle')}
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#4B5563]">
            {auditSnapshot.limitations.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
