import { BookOpen, Calculator, HelpCircle, Scale, Sprout, Truck } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { useTranslation } from '../../hooks/useTranslation';

export function HelpPage() {
  const { t } = useTranslation();

  const topics = [
    {
      key: 'whatIsMandi',
      icon: Sprout,
      title: t('help.topics.whatIsMandi.title'),
      body: t('help.topics.whatIsMandi.body'),
    },
    {
      key: 'priceBands',
      icon: Scale,
      title: t('help.topics.priceBands.title'),
      body: t('help.topics.priceBands.body'),
    },
    {
      key: 'arrivalsGrading',
      icon: BookOpen,
      title: t('help.topics.arrivalsGrading.title'),
      body: t('help.topics.arrivalsGrading.body'),
    },
    {
      key: 'transportDeductions',
      icon: Truck,
      title: t('help.topics.transportDeductions.title'),
      body: t('help.topics.transportDeductions.body'),
    },
    {
      key: 'compareCalculate',
      icon: Calculator,
      title: t('help.topics.compareCalculate.title'),
      body: t('help.topics.compareCalculate.body'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D]">
          <HelpCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">{t('help.title')}</h1>
          <p className="mt-1 text-sm text-[#4B5563]">{t('help.subtitle')}</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {topics.map((topic) => {
          const Icon = topic.icon;
          return (
            <Card key={topic.key} className="border-l-4 border-l-[#15803D]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#0F3D24]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F3D24]">{topic.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#1E2522]">{topic.body}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
