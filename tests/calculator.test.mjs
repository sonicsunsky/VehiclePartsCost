import assert from 'node:assert/strict';
import {
  getVehicleById,
  getAllVehicles,
  getVehicleDisplayName,
  getVehicleWarrantyNote
} from '../data/vehicles.js';
import { MAINTENANCE_ITEMS } from '../data/maintenance.js';
import { FAULT_PARTS } from '../data/parts.js';
import {
  calculateMaintenanceItem,
  getRecommendedMaintenanceIds,
  calculateFaultPart,
  calculatePaintRepair,
  calculateInsuranceImpact,
  calculateIceVsEvComparison
} from '../js/calculator.js';
import { formatMoney, convertFromCny, convertToCny } from '../js/i18n.js';

console.log('Running VehiclePartsCost i18n & global catalog unit tests...');

// 1. Global & domestic vehicle catalog coverage
const allVehicles = getAllVehicles();
assert.ok(allVehicles.length >= 90, `Expected at least 90 global/domestic vehicles, got ${allVehicles.length}`);

for (const origin of ['cn', 'jp', 'de', 'us', 'kr', 'eu']) {
  assert.ok(allVehicles.some((v) => v.origin === origin), `Missing vehicles for origin: ${origin}`);
}
for (const pt of ['ice', 'bev', 'phev']) {
  assert.ok(allVehicles.some((v) => v.powertrain === pt), `Missing vehicles for powertrain: ${pt}`);
}

// Verify bilingual names & notes
const liL6 = getVehicleById('li-l6');
assert.equal(getVehicleDisplayName(liL6, 'zh'), '理想 L6');
assert.equal(getVehicleDisplayName(liL6, 'en'), 'Li Auto L6 EREV');
assert.ok(getVehicleWarrantyNote(liL6, 'zh').length > 10);
assert.ok(getVehicleWarrantyNote(liL6, 'en').length > 10);

const porsche911 = getVehicleById('porsche-911');
assert.equal(getVehicleDisplayName(porsche911, 'en'), 'Porsche 911 Carrera');
const rivian = getVehicleById('rivian-r1s');
assert.equal(rivian.origin, 'us');
assert.equal(rivian.powertrain, 'bev');
const ioniq5 = getVehicleById('hyundai-ioniq5');
assert.equal(ioniq5.origin, 'kr');

// 2. Currency conversion sanity
assert.equal(formatMoney(720, 'CNY'), '¥720');
assert.equal(formatMoney(720, 'USD'), '$100');
assert.equal(convertFromCny(720, 'USD'), 100);
assert.equal(convertToCny(100, 'USD'), 720);

// 3. Maintenance pricing: ICE vs BEV & zh/CNY vs en/USD
const benzC = getVehicleById('benz-c-class');
const modelY = getVehicleById('tesla-model-y');
const qinDmi = getVehicleById('byd-qin-plus-dmi');

assert.ok(getRecommendedMaintenanceIds(benzC, 'minor').includes('engine_oil'));
assert.ok(!getRecommendedMaintenanceIds(modelY, 'minor').includes('engine_oil'));
assert.ok(getRecommendedMaintenanceIds(modelY, 'minor').includes('ev_tri_check'));
assert.ok(getRecommendedMaintenanceIds(qinDmi, 'minor').includes('engine_oil'));
assert.ok(getRecommendedMaintenanceIds(qinDmi, 'minor').includes('ev_tri_check'));

const oilItem = MAINTENANCE_ITEMS.find((i) => i.id === 'engine_oil');
const benzOilZh = calculateMaintenanceItem(oilItem, benzC, 'tier2', 'zh', 'CNY');
const benzOilEn = calculateMaintenanceItem(oilItem, benzC, 'tier2', 'en', 'USD');
assert.ok(benzOilZh.total4s > benzOilZh.totalShop);
assert.ok(benzOilZh.formula4s.includes('¥'));
assert.ok(benzOilEn.formula4s.includes('$') && benzOilEn.formula4s.includes('Parts('));

// 4. Fault parts: Tire dynamic sizing & English formula
const tirePart = FAULT_PARTS.find((p) => p.id === 'tire_replace');
const modelYTiresEn = calculateFaultPart(tirePart, modelY, 'tier2', {
  qty: 2,
  tireGrade: 'mid',
  lang: 'en',
  currency: 'USD'
});
assert.ok(modelYTiresEn.formula4s.includes('$') && modelYTiresEn.detailTag.includes('19"'));

// 5. Paint repair: Multi-panel bilingual
const paintEn = calculatePaintRepair({
  selectedPanelIds: ['fl_door', 'hood'],
  severityId: 'light_dent',
  paintTypeId: 'pearl',
  vehicle: benzC,
  cityTierId: 'tier1',
  lang: 'en',
  currency: 'USD'
});
assert.equal(paintEn.panelCount, 2);
assert.equal(paintEn.items[0].panelName, 'Front-Left Door');
assert.ok(paintEn.items[0].formula4s.includes('Bodywork(') && paintEn.items[0].formula4s.includes('$'));

// 6. Insurance 3-year NCD claim decision in zh & en
const smallClaimZh = calculateInsuranceImpact({
  repairCost: 800,
  currentCommercialPremium: 3000,
  historyId: 'no_claim_3',
  lang: 'zh',
  currency: 'CNY'
});
assert.equal(smallClaimZh.verdict, 'self_pay');
assert.ok(smallClaimZh.verdictTitle.includes('自费'));

const bigClaimEn = calculateInsuranceImpact({
  repairCost: 18000,
  currentCommercialPremium: 3000,
  historyId: 'no_claim_3',
  involveThirdPartyJqx: true,
  lang: 'en',
  currency: 'USD'
});
assert.equal(bigClaimEn.verdict, 'claim');
assert.ok(bigClaimEn.verdictTitle.includes('Claim'));
assert.ok(bigClaimEn.steps[0].formula.includes('$'));

// 7. ICE vs EV lifecycle comparison
const comparison = calculateIceVsEvComparison('20w', 'tier2', 'en', 'USD');
assert.equal(comparison.rows.length, 3);

console.log(`✅ All unit tests passed! (${allVehicles.length} global & Chinese models verified)`);
