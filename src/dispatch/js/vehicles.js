// @ts-check
/* ============ 車輛規格、人數編制、案件類別與 SVG 圖示 ============ */

/** @type {readonly import("./types.js").VehicleSpec[]} */
export const VEHICLES = [
  { id: "12", code: "安和12", name: "消防車", purpose: "通用消防勤務", iconKey: "engine" },
  { id: "16", code: "安和16", name: "小型消防車", purpose: "狹小巷弄通用消防勤務", iconKey: "small" },
  { id: "31", code: "安和31", name: "雲梯車", purpose: "高處救援", iconKey: "ladder" },
  { id: "61", code: "安和61", name: "水庫車", purpose: "大量水源支援", iconKey: "tank" },
  { id: "71", code: "安和71", name: "救助器材車", purpose: "救助與破壞勤務", iconKey: "rescue" },
  { id: "91", code: "安和91", name: "救護車", purpose: "傷病患救護", iconKey: "amb" },
  { id: "92", code: "安和92", name: "救護車", purpose: "傷病患救護", iconKey: "amb" },
  { id: "P", code: "安和警", name: "警備車", purpose: "人員支援", iconKey: "cmd" },
  { id: "B", code: "安和艇", name: "拖曳式救生艇", purpose: "水域救援", iconKey: "boat" }
];

/** @type {Readonly<Record<import("./types.js").VehicleId, number>>} */
export const VEHICLE_CREW_SIZE = {
  "12": 4,
  "16": 3,
  "31": 3,
  "61": 2,
  "71": 4,
  "91": 2,
  "92": 2,
  P: 4,
  B: 3
};

/** @type {Readonly<Record<import("./types.js").IncidentType, string>>} */
export const INCIDENT_TYPES = {
  fire: "火災",
  ems: "救護－急病",
  trauma: "救護－車禍／創傷",
  rescue: "救助－受困",
  water: "水域救援",
  other: "其他"
};

/** @type {Map<string, import("./types.js").VehicleSpec>} */
const VEHICLE_BY_ID = new Map(VEHICLES.map((vehicle) => [vehicle.id, vehicle]));

/**
 * 依車輛代號取得顯示呼號（例如 "91" → "安和91"）
 * @param {string} id
 * @returns {string}
 */
export function getVehicleCode(id) {
  return VEHICLE_BY_ID.get(id)?.code ?? id;
}

/**
 * 產生車輛側面 SVG 圖示字串
 * @param {import("./types.js").VehicleIconKey} iconKey
 * @returns {string}
 */
export function renderVehicleIcon(iconKey) {
  const wheelSvg =
    '<circle cx="16" cy="32" r="5" fill="#0b0f18" stroke="#aab4c8" stroke-width="2"/><circle cx="48" cy="32" r="5" fill="#0b0f18" stroke="#aab4c8" stroke-width="2"/>';
  const red = "#e5383b";
  const glass = "#bfe3ff";
  /**
   * @param {number} x
   * @param {string} color
   */
  const renderCab = (x, color) =>
    `<path d="M${x} 30V16h9l6 7v7z" fill="${color}"/><path d="M${x + 2} 18h6l4 5h-10z" fill="${glass}"/>`;

  /** @type {Record<import("./types.js").VehicleIconKey, string>} */
  const bodyByIcon = {
    engine: `<rect x="4" y="13" width="40" height="17" rx="2" fill="${red}"/>${renderCab(44, red)}<rect x="8" y="8" width="30" height="3" fill="#cfd6e4"/><path d="M12 8v3M18 8v3M24 8v3M30 8v3" stroke="#6b7690"/><circle cx="26" cy="21" r="5" fill="none" stroke="#ffd166" stroke-width="2"/><rect x="48" y="12" width="5" height="3" rx="1" fill="#4da3ff"/>`,
    small: `<rect x="12" y="16" width="30" height="14" rx="2" fill="${red}"/>${renderCab(42, red)}<circle cx="27" cy="23" r="4" fill="none" stroke="#ffd166" stroke-width="2"/><rect x="46" y="12" width="5" height="3" rx="1" fill="#4da3ff"/><path d="M12 13h26" stroke="#cfd6e4" stroke-width="2"/>`,
    ladder: `<rect x="4" y="19" width="40" height="11" rx="2" fill="${red}"/>${renderCab(44, red)}<path d="M8 18L52 3M10 21L54 6" stroke="#cfd6e4" stroke-width="2"/><path d="M16 15l2 3M24 12l2 3M32 9l2 3M40 7l2 3M48 4l2 3" stroke="#cfd6e4" stroke-width="1.5"/>`,
    tank: `<rect x="4" y="24" width="40" height="6" fill="#8d2022"/><rect x="4" y="9" width="40" height="17" rx="8" fill="${red}"/><path d="M8 18h32" stroke="#4da3ff" stroke-width="4"/><path d="M24 12c-3 4-3 6 0 6s3-2 0-6z" fill="#fff" transform="translate(0 -1)"/>${renderCab(44, red)}`,
    rescue: `<rect x="4" y="9" width="40" height="21" rx="2" fill="${red}"/><path d="M4 22h40" stroke="#ff9f1c" stroke-width="4"/><rect x="8" y="12" width="9" height="7" fill="#7d1a1c"/><rect x="20" y="12" width="9" height="7" fill="#7d1a1c"/><rect x="32" y="12" width="9" height="7" fill="#7d1a1c"/>${renderCab(44, red)}<rect x="48" y="12" width="5" height="3" rx="1" fill="#4da3ff"/>`,
    amb: `<path d="M4 30V11a2 2 0 012-2h34l14 12v9z" fill="#f4f7fb"/><path d="M41 12l9 8H41z" fill="${glass}"/><path d="M4 25h50" stroke="${red}" stroke-width="3"/><path d="M19 12h6v4h4v5h-4v0h-6v0h-4v-5h4z" fill="${red}" transform="translate(0 -1)"/><rect x="24" y="5" width="8" height="4" rx="1" fill="#4da3ff"/>`,
    cmd: `<path d="M6 30v-8l8-2 6-8h20l8 8 10 3v7z" fill="${red}"/><path d="M22 14h8v6H17zM33 14h6l5 6H33z" fill="${glass}"/><rect x="26" y="8" width="10" height="3" rx="1" fill="#4da3ff"/><path d="M6 26h52" stroke="#fff" stroke-width="2"/>`,
    boat: `<path d="M6 12h44l8 5-6 9H12z" fill="#ff7b00"/><path d="M6 12h44l8 5H9z" fill="#ffa24a"/><rect x="2" y="14" width="6" height="9" rx="1" fill="#39465e"/><path d="M2 29h54l6-3" stroke="#aab4c8" stroke-width="2" fill="none"/><circle cx="30" cy="33" r="4.5" fill="#0b0f18" stroke="#aab4c8" stroke-width="2"/>`
  };

  const wheels = iconKey === "boat" ? "" : wheelSvg;
  return `<svg viewBox="0 0 64 40" aria-hidden="true">${bodyByIcon[iconKey]}${wheels}</svg>`;
}
