/**
 * 交互式俯视车身覆盖件 SVG 图（支持中英双语标注）
 */

const SVG_LABELS = {
  zh: {
    aria: '交互式车身部位选择图',
    front_bumper: '前保险杠',
    fl_fender: '左前翼',
    fr_fender: '右前翼',
    hood: '引擎盖',
    windshield: '前风挡',
    fl_door: '左前门',
    fr_door: '右前门',
    roof: '车顶',
    rl_door: '左后门',
    rr_door: '右后门',
    rear_glass: '后风挡',
    rl_fender: '左后翼',
    rr_fender: '右后翼',
    trunk: '尾门 / 后盖',
    rear_bumper: '后保险杠',
    rear_dir: '车尾方向'
  },
  en: {
    aria: 'Interactive Top-Down Car Body Panel Selector',
    front_bumper: 'Front Bumper',
    fl_fender: 'FL Fnd',
    fr_fender: 'FR Fnd',
    hood: 'Hood',
    windshield: 'Windshield',
    fl_door: 'FL Dr',
    fr_door: 'FR Dr',
    roof: 'Roof',
    rl_door: 'RL Dr',
    rr_door: 'RR Dr',
    rear_glass: 'Rear Glass',
    rl_fender: 'RL Qtr',
    rr_fender: 'RR Qtr',
    trunk: 'Trunk / Lid',
    rear_bumper: 'Rear Bumper',
    rear_dir: 'REAR'
  }
};

export function renderCarSvg(selectedPanelIds = [], lang = 'zh') {
  const isSel = (id) => (selectedPanelIds.includes(id) ? 'selected' : '');
  const L = SVG_LABELS[lang] || SVG_LABELS.zh;

  return `
    <svg class="car-svg" viewBox="0 0 240 460" role="img" aria-label="${L.aria}">
      <rect x="16" y="78" width="14" height="58" rx="5" fill="#1E293B" />
      <rect x="210" y="78" width="14" height="58" rx="5" fill="#1E293B" />
      <rect x="16" y="316" width="14" height="58" rx="5" fill="#1E293B" />
      <rect x="210" y="316" width="14" height="58" rx="5" fill="#1E293B" />

      <g data-panel-id="front_bumper">
        <path class="car-panel ${isSel('front_bumper')}" d="M 54 16 Q 120 4 186 16 L 198 46 Q 120 38 42 46 Z" />
        <text class="car-panel-label" x="120" y="29">${L.front_bumper}</text>
      </g>

      <g data-panel-id="fl_fender">
        <path class="car-panel ${isSel('fl_fender')}" d="M 42 49 L 64 47 L 64 148 L 34 152 L 34 70 Q 34 55 42 49 Z" />
        <text class="car-panel-label" x="49" y="102">${L.fl_fender}</text>
      </g>

      <g data-panel-id="fr_fender">
        <path class="car-panel ${isSel('fr_fender')}" d="M 198 49 L 176 47 L 176 148 L 206 152 L 206 70 Q 206 55 198 49 Z" />
        <text class="car-panel-label" x="191" y="102">${L.fr_fender}</text>
      </g>

      <g data-panel-id="hood">
        <path class="car-panel ${isSel('hood')}" d="M 67 47 Q 120 42 173 47 L 173 142 Q 120 136 67 142 Z" />
        <text class="car-panel-label" x="120" y="95">${L.hood}</text>
      </g>

      <path class="car-glass" d="M 68 146 Q 120 140 172 146 L 166 196 Q 120 192 74 196 Z" />
      <text class="car-panel-label" x="120" y="170" style="fill:#64748B;font-weight:500;">${L.windshield}</text>

      <g data-panel-id="fl_door">
        <path class="car-panel ${isSel('fl_door')}" d="M 34 156 L 68 152 L 68 242 L 34 242 Z" />
        <text class="car-panel-label" x="51" y="198">${L.fl_door}</text>
      </g>

      <g data-panel-id="fr_door">
        <path class="car-panel ${isSel('fr_door')}" d="M 206 156 L 172 152 L 172 242 L 206 242 Z" />
        <text class="car-panel-label" x="189" y="198">${L.fr_door}</text>
      </g>

      <g data-panel-id="roof">
        <rect class="car-panel ${isSel('roof')}" x="72" y="200" width="96" height="118" rx="10" />
        <text class="car-panel-label" x="120" y="259">${L.roof}</text>
      </g>

      <g data-panel-id="rl_door">
        <path class="car-panel ${isSel('rl_door')}" d="M 34 246 L 68 246 L 68 326 L 34 326 Z" />
        <text class="car-panel-label" x="51" y="286">${L.rl_door}</text>
      </g>

      <g data-panel-id="rr_door">
        <path class="car-panel ${isSel('rr_door')}" d="M 206 246 L 172 246 L 172 326 L 206 326 Z" />
        <text class="car-panel-label" x="189" y="286">${L.rr_door}</text>
      </g>

      <path class="car-glass" d="M 74 322 Q 120 326 166 322 L 172 362 Q 120 366 68 362 Z" />
      <text class="car-panel-label" x="120" y="344" style="fill:#64748B;font-weight:500;">${L.rear_glass}</text>

      <g data-panel-id="rl_fender">
        <path class="car-panel ${isSel('rl_fender')}" d="M 34 330 L 64 330 L 64 410 L 42 406 Q 34 398 34 384 Z" />
        <text class="car-panel-label" x="49" y="370">${L.rl_fender}</text>
      </g>

      <g data-panel-id="rr_fender">
        <path class="car-panel ${isSel('rr_fender')}" d="M 206 330 L 176 330 L 176 410 L 198 406 Q 206 398 206 384 Z" />
        <text class="car-panel-label" x="191" y="370">${L.rr_fender}</text>
      </g>

      <g data-panel-id="trunk">
        <path class="car-panel ${isSel('trunk')}" d="M 67 366 Q 120 370 173 366 L 173 412 Q 120 416 67 412 Z" />
        <text class="car-panel-label" x="120" y="390">${L.trunk}</text>
      </g>

      <g data-panel-id="rear_bumper">
        <path class="car-panel ${isSel('rear_bumper')}" d="M 42 414 Q 120 422 198 414 L 186 444 Q 120 456 54 444 Z" />
        <text class="car-panel-label" x="120" y="432">${L.rear_bumper}</text>
      </g>

      <text x="120" y="458" text-anchor="middle" style="font-size:8.5px;fill:#94A3B8;font-weight:600;">${L.rear_dir}</text>
    </svg>
  `;
}
