import type { KeyboardEvent } from 'react';
import type { InjectionSiteId } from '../../data/endocrinologyContent';

interface InjectionRotationDiagramProps {
  selectedSite: InjectionSiteId;
  onSelectSite: (site: InjectionSiteId) => void;
}

const SILHOUETTE_PATH =
  'M66 52 Q90 46 114 52 L134 64 L144 132 L130 135 L122 86 L118 148 L124 264 L102 264 L94 176 L86 176 L78 264 L56 264 L62 148 L58 86 L50 135 L36 132 L46 64 Z';

export function InjectionRotationDiagram({
  selectedSite,
  onSelectSite,
}: InjectionRotationDiagramProps) {
  const zoneFill = (site: InjectionSiteId) =>
    selectedSite === site ? '#14533C' : '#D5E7DF';
  const zoneStroke = (site: InjectionSiteId) =>
    selectedSite === site ? '#0B3B29' : '#14533C';
  const zoneOpacity = (site: InjectionSiteId) =>
    selectedSite === site ? 0.88 : 0.65;

  const handleZoneKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    site: InjectionSiteId
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectSite(site);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4 bg-[#FAF9F6] border border-[#E6E4DE] rounded-xl p-4 sm:p-5">
      {/* Front Silhouette: Abdomen + Outer Thighs */}
      <figure className="flex flex-col items-center">
        <figcaption className="text-xs font-semibold text-[#525C58] mb-2 text-center">
          正面（腹部、大腿前外側）
        </figcaption>
        <svg
          viewBox="0 0 180 280"
          className="w-full max-w-[170px] h-auto"
          role="img"
          aria-label="正面胰島素注射部位圖：腹部與大腿前外側"
        >
          <circle
            cx="90"
            cy="28"
            r="17"
            fill="#EFECE6"
            stroke="#8C9691"
            strokeWidth="2"
          />
          <path
            d={SILHOUETTE_PATH}
            fill="#EFECE6"
            stroke="#8C9691"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          <g
            role="button"
            tabIndex={0}
            aria-label="選擇腹部注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('abdomen')}
            onKeyDown={(e) => handleZoneKeyDown(e, 'abdomen')}
          >
            <ellipse
              cx="74"
              cy="120"
              rx="11"
              ry="18"
              fill={zoneFill('abdomen')}
              fillOpacity={zoneOpacity('abdomen')}
              stroke={zoneStroke('abdomen')}
              strokeWidth="2"
            />
            <ellipse
              cx="106"
              cy="120"
              rx="11"
              ry="18"
              fill={zoneFill('abdomen')}
              fillOpacity={zoneOpacity('abdomen')}
              stroke={zoneStroke('abdomen')}
              strokeWidth="2"
            />
            <circle
              cx="90"
              cy="120"
              r="7"
              fill="#FAF9F6"
              stroke="#991B1B"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <circle cx="90" cy="120" r="1.5" fill="#991B1B" />
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="選擇大腿前外側注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('thigh')}
            onKeyDown={(e) => handleZoneKeyDown(e, 'thigh')}
          >
            <rect
              x="60"
              y="174"
              width="13"
              height="44"
              rx="6"
              fill={zoneFill('thigh')}
              fillOpacity={zoneOpacity('thigh')}
              stroke={zoneStroke('thigh')}
              strokeWidth="2"
            />
            <rect
              x="107"
              y="174"
              width="13"
              height="44"
              rx="6"
              fill={zoneFill('thigh')}
              fillOpacity={zoneOpacity('thigh')}
              stroke={zoneStroke('thigh')}
              strokeWidth="2"
            />
          </g>
        </svg>
        <p className="text-xs text-[#991B1B] mt-1 text-center">
          紅圈為肚臍 5 公分避開區
        </p>
      </figure>

      {/* Back Silhouette: Upper Outer Arms + Upper Outer Buttocks */}
      <figure className="flex flex-col items-center">
        <figcaption className="text-xs font-semibold text-[#525C58] mb-2 text-center">
          背面（上臂後外側、臀部外上）
        </figcaption>
        <svg
          viewBox="0 0 180 280"
          className="w-full max-w-[170px] h-auto"
          role="img"
          aria-label="背面胰島素注射部位圖：上臂後外側與臀部外上側"
        >
          <circle
            cx="90"
            cy="28"
            r="17"
            fill="#EFECE6"
            stroke="#8C9691"
            strokeWidth="2"
          />
          <path
            d={SILHOUETTE_PATH}
            fill="#EFECE6"
            stroke="#8C9691"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          <g
            role="button"
            tabIndex={0}
            aria-label="選擇上臂後外側注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('arm')}
            onKeyDown={(e) => handleZoneKeyDown(e, 'arm')}
          >
            <rect
              x="42"
              y="74"
              width="11"
              height="32"
              rx="5"
              transform="rotate(8 47 90)"
              fill={zoneFill('arm')}
              fillOpacity={zoneOpacity('arm')}
              stroke={zoneStroke('arm')}
              strokeWidth="2"
            />
            <rect
              x="127"
              y="74"
              width="11"
              height="32"
              rx="5"
              transform="rotate(-8 132 90)"
              fill={zoneFill('arm')}
              fillOpacity={zoneOpacity('arm')}
              stroke={zoneStroke('arm')}
              strokeWidth="2"
            />
          </g>

          <g
            role="button"
            tabIndex={0}
            aria-label="選擇臀部外上側注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('buttock')}
            onKeyDown={(e) => handleZoneKeyDown(e, 'buttock')}
          >
            <ellipse
              cx="73"
              cy="148"
              rx="12"
              ry="13"
              fill={zoneFill('buttock')}
              fillOpacity={zoneOpacity('buttock')}
              stroke={zoneStroke('buttock')}
              strokeWidth="2"
            />
            <ellipse
              cx="107"
              cy="148"
              rx="12"
              ry="13"
              fill={zoneFill('buttock')}
              fillOpacity={zoneOpacity('buttock')}
              stroke={zoneStroke('buttock')}
              strokeWidth="2"
            />
          </g>
        </svg>
        <p className="text-xs text-[#525C58] mt-1 text-center">
          點擊任一綠色區域查看說明
        </p>
      </figure>
    </div>
  );
}
