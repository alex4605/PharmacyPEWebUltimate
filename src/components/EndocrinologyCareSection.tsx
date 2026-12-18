import { useEffect, useState } from 'react';
import {
  Activity,
  FlaskConical,
  Footprints,
  Pill,
  Syringe,
  Tablets,
} from 'lucide-react';
import {
  ENDOCRINOLOGY_TABS,
  type EndocrinologyTabId,
} from '../data/endocrinologyContent';
import { HypoglycemiaTab } from './endocrinology/HypoglycemiaTab';
import { ThyroidTab } from './endocrinology/ThyroidTab';
import { InsulinPenTab } from './endocrinology/InsulinPenTab';
import { DiabeticFootTab } from './endocrinology/DiabeticFootTab';
import { LabPrepTab } from './endocrinology/LabPrepTab';
import { OralDmTab } from './endocrinology/OralDmTab';

interface EndocrinologyCareSectionProps {
  initialTab?: EndocrinologyTabId;
}

const TAB_ICONS: Record<EndocrinologyTabId, typeof Activity> = {
  hypoglycemia: Activity,
  thyroid: Pill,
  insulin: Syringe,
  'diabetic-foot': Footprints,
  'lab-prep': FlaskConical,
  'oral-dm': Tablets,
};

export function EndocrinologyCareSection({
  initialTab = 'hypoglycemia',
}: EndocrinologyCareSectionProps) {
  const [activeTab, setActiveTab] = useState<EndocrinologyTabId>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const activeTabMeta =
    ENDOCRINOLOGY_TABS.find((tab) => tab.id === activeTab) ??
    ENDOCRINOLOGY_TABS[0];

  return (
    <section
      id="endocrinology-care"
      className="py-8 sm:py-12"
      aria-labelledby="endocrinology-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-7 sm:space-y-8">
        {/* Section Header */}
        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-medium tracking-wider text-[#14533C]">
            內分泌門診衛教專區 · 實證用藥與居家照護重點
          </p>
          <h2
            id="endocrinology-heading"
            className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.3]"
          >
            {activeTabMeta.title}
          </h2>
        </div>

        {/* 6-Topic Segmented Navigation Bar (2x3 on iPad 7 portrait, 3x2 on landscape) */}
        <div
          className="grid grid-cols-2 md:grid-cols-3 gap-2 p-1.5 bg-[#EFECE6] rounded-xl"
          role="tablist"
          aria-label="內分泌衛教主題切換"
        >
          {ENDOCRINOLOGY_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[50px] px-3.5 py-2.5 rounded-lg text-left transition-colors flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#14533C] font-semibold shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-sm sm:text-base leading-snug">
                  {tab.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {activeTab === 'hypoglycemia' && <HypoglycemiaTab />}
        {activeTab === 'thyroid' && <ThyroidTab />}
        {activeTab === 'insulin' && <InsulinPenTab />}
        {activeTab === 'diabetic-foot' && <DiabeticFootTab />}
        {activeTab === 'lab-prep' && <LabPrepTab />}
        {activeTab === 'oral-dm' && <OralDmTab />}
      </div>
    </section>
  );
}
