import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  Languages,
  Scale,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { useTranslation } from '../../hooks/useTranslation';
import { formatINR } from '../../utils/formatters';

export function LandingPage() {
  const { language, t } = useTranslation();

  return (
    <div className="space-y-12 pb-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D5CEBE] bg-gradient-to-br from-[#0F3D24] via-[#134E2E] to-[#166534] px-6 py-10 text-white shadow-lg sm:px-10 sm:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-100">
              <Sprout className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              {t('landing.badge')}
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {t('landing.headline')}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              {t('landing.subheadline')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/dashboard"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0F3D24] shadow-sm transition hover:bg-[#ECFDF5]"
              >
                {t('landing.primaryCta')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/explorer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-emerald-200/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                {t('landing.secondaryCta')}
              </Link>
            </div>
          </div>

          {/* Illustrative Transparency Preview Card (clearly marked sample) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/20 bg-white/95 p-5 text-[#1E2522] shadow-xl">
              <div className="flex items-center justify-between gap-2 border-b border-[#E2DDD0] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D24]">
                  {t('crops.onion')} • 10 {t('common.quintal')}
                </span>
                <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                  {t('common.sampleBadge')}
                </span>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Lasalgaon APMC</span>
                    <span className="font-mono-num font-bold text-[#0F3D24]">
                      {formatINR(2180, language)} {t('common.perQuintal')}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-[#4B5563]">
                    <span>{t('comparison.estimatedNetPerQtl')}</span>
                    <span className="font-mono-num font-semibold text-[#15803D]">
                      {formatINR(2040, language)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Azadpur Mandi</span>
                    <span className="font-mono-num font-bold text-[#1E2522]">
                      {formatINR(2410, language)} {t('common.perQuintal')}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-[#4B5563]">
                    <span>{t('comparison.estimatedNetPerQtl')}</span>
                    <span className="font-mono-num font-semibold text-amber-800">
                      {formatINR(1995, language)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#4B5563]">
                {t('comparison.subtitle')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <SampleDataBanner />

      {/* Problem Explanation */}
      <section aria-labelledby="problem-heading" className="space-y-6">
        <div className="max-w-3xl">
          <h2 id="problem-heading" className="text-2xl font-bold text-[#0F3D24] sm:text-3xl">
            {t('landing.problemTitle')}
          </h2>
          <p className="mt-2 text-base text-[#4B5563]">{t('landing.problemSubtitle')}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { title: t('landing.problems.p1Title'), desc: t('landing.problems.p1Desc') },
            { title: t('landing.problems.p2Title'), desc: t('landing.problems.p2Desc') },
            { title: t('landing.problems.p3Title'), desc: t('landing.problems.p3Desc') },
          ].map((item) => (
            <Card key={item.title} className="border-t-4 border-t-[#0F3D24]">
              <h3 className="text-lg font-bold text-[#1E2522]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        aria-labelledby="solution-heading"
        className="rounded-3xl border border-[#E2DDD0] bg-[#EDE8DC]/55 p-6 sm:p-10"
      >
        <div className="max-w-3xl">
          <h2 id="solution-heading" className="text-2xl font-bold text-[#0F3D24] sm:text-3xl">
            {t('landing.solutionTitle')}
          </h2>
          <p className="mt-2 text-base text-[#4B5563]">{t('landing.solutionSubtitle')}</p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            { title: t('landing.steps.s1Title'), desc: t('landing.steps.s1Desc') },
            { title: t('landing.steps.s2Title'), desc: t('landing.steps.s2Desc') },
            { title: t('landing.steps.s3Title'), desc: t('landing.steps.s3Desc') },
          ].map((step) => (
            <Card key={step.title} className="bg-white">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-base font-bold text-[#0F3D24]">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{step.desc}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Platform Features */}
      <section aria-labelledby="features-heading" className="space-y-6">
        <h2 id="features-heading" className="text-2xl font-bold text-[#0F3D24] sm:text-3xl">
          {t('landing.featuresTitle')}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Scale,
              title: t('landing.features.f1Title'),
              desc: t('landing.features.f1Desc'),
              to: '/explorer',
            },
            {
              icon: Calculator,
              title: t('landing.features.f2Title'),
              desc: t('landing.features.f2Desc'),
              to: '/calculator',
            },
            {
              icon: BarChart3,
              title: t('landing.features.f3Title'),
              desc: t('landing.features.f3Desc'),
              to: '/insights',
            },
            {
              icon: Languages,
              title: t('landing.features.f4Title'),
              desc: t('landing.features.f4Desc'),
              to: '/settings',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Link key={feat.to} to={feat.to} className="group block rounded-2xl">
                <Card className="h-full transition group-hover:border-[#15803D]/50">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#15803D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1E2522] group-hover:text-[#0F3D24]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{feat.desc}</p>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Transparency & Languages Highlight */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col justify-between bg-white">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-[#15803D]" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-bold text-[#0F3D24]">{t('landing.transparencyTitle')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {t('landing.transparencyBody')}
              </p>
            </div>
          </div>
          <div className="mt-5">
            <Link
              to="/testing-lab"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#15803D] hover:underline"
            >
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              {t('nav.testingLab')}
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between bg-[#FAF9F5]">
          <div>
            <h2 className="text-xl font-bold text-[#0F3D24]">
              {t('landing.languagesBannerTitle')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              {t('landing.languagesBannerDesc')}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <LanguageSwitcher />
            <Link
              to="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
            >
              {t('common.goToDashboard')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
