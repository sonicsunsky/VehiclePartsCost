import assert from 'node:assert/strict';
import { getVehicleById, getAllVehicles } from '../data/vehicles.js';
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

console.log('Running VehiclePartsCost calculation engine unit tests...');

// 1. Vehicle catalog sanity
const allVehicles = getAllVehicles();
assert.ok(allVehicles.length >= 25, `Expected at least 25 vehicles, got ${allVehicles.length}`);
assert.ok(allVehicles.some((v) => v.powertrain === 'ice'));
assert.ok(allVehicles.some((v) => v.powertrain === 'bev'));
assert.ok(allVehicles.some((v) => v.powertrain === 'phev'));

// 2. Maintenance pricing: ICE vs BEV & 4S vs Repair Shop
const benzC = getVehicleById('benz-c-class');
const modelY = getVehicleById('tesla-model-y');
const qinDmi = getVehicleById('byd-qin-plus-dmi');

const benzMinorIds = getRecommendedMaintenanceIds(benzC, 'minor');
assert.ok(benzMinorIds.includes('engine_oil'));
assert.ok(benzMinorIds.includes('oil_filter'));
assert.ok(!benzMinorIds.includes('ev_tri_check'));

const teslaMinorIds = getRecommendedMaintenanceIds(modelY, 'minor');
assert.ok(!teslaMinorIds.includes('engine_oil'), 'BEV should not require engine oil');
assert.ok(teslaMinorIds.includes('ev_tri_check'), 'BEV should include tri-electric inspection');

const qinMinorIds = getRecommendedMaintenanceIds(qinDmi, 'minor');
assert.ok(qinMinorIds.includes('engine_oil'), 'PHEV should include engine oil');
assert.ok(qinMinorIds.includes('ev_tri_check'), 'PHEV should include tri-electric inspection');

const oilItem = MAINTENANCE_ITEMS.find((i) => i.id === 'engine_oil');
const benzOilTier2 = calculateMaintenanceItem(oilItem, benzC, 'tier2');
const benzOilTier1 = calculateMaintenanceItem(oilItem, benzC, 'tier1');
assert.ok(benzOilTier2.total4s > benzOilTier2.totalShop, '4S cost should exceed repair shop cost');
assert.ok(benzOilTier1.labor4s > benzOilTier2.labor4s, 'Tier 1 city labor should exceed Tier 2');
assert.ok(benzOilTier2.formula4s.includes('5.5L'), 'Formula should show exact oil liters');

// 3. Fault parts: Tire dynamic sizing + luxury headlight scaling
const tirePart = FAULT_PARTS.find((p) => p.id === 'tire_replace');
const headlightPart = FAULT_PARTS.find((p) => p.id === 'headlight_led');

const modelYTiresEco = calculateFaultPart(tirePart, modelY, 'tier2', { qty: 2, tireGrade: 'eco' });
const modelYTiresOem = calculateFaultPart(tirePart, modelY, 'tier2', { qty: 2, tireGrade: 'oem' });
assert.ok(modelYTiresOem.totalShop > modelYTiresEco.totalShop, 'OEM tires should cost more than eco tires');
assert.equal(modelYTiresEco.qty, 2);

const corolla = getVehicleById('toyota-corolla');
const benzLight = calculateFaultPart(headlightPart, benzC, 'tier2', { qty: 1 });
const corollaLight = calculateFaultPart(headlightPart, corolla, 'tier2', { qty: 1 });
assert.ok(benzLight.total4s > corollaLight.total4s * 2.5, 'Luxury headlight should scale significantly');

// 4. Paint repair: Polish vs Paint vs Heavy Dent + Multi-panel
const paintLight = calculatePaintRepair({
  selectedPanelIds: ['front_bumper'],
  severityId: 'polish',
  paintTypeId: 'metallic',
  vehicle: corolla,
  cityTierId: 'tier2'
});
assert.equal(paintLight.items[0].paint4s, 0, 'Polish level should not charge repainting');
assert.ok(paintLight.total4s > 0 && paintLight.total4s > paintLight.totalShop);

const paintTwoPanels = calculatePaintRepair({
  selectedPanelIds: ['fl_door', 'hood'],
  severityId: 'light_dent',
  paintTypeId: 'pearl',
  vehicle: benzC,
  cityTierId: 'tier1'
});
assert.equal(paintTwoPanels.panelCount, 2);
assert.equal(paintTwoPanels.totalPanelsWeight, 2.2);
assert.ok(paintTwoPanels.total4s > paintTwoPanels.totalShop);
assert.ok(paintTwoPanels.items[0].sheet4s > 0, 'Dent severity should include sheet metal labor');

// 5. Insurance NCD 3-year claim impact & break-even logic
const smallScratchInsurance = calculateInsuranceImpact({
  repairCost: 800,
  currentCommercialPremium: 3000,
  historyId: 'no_claim_3',
  priorClaimsThisYear: 0,
  involveThirdPartyJqx: false,
  hasSevereInjury: false,
  seats: 5,
  autonomyPenaltyPct: 5
});
assert.equal(smallScratchInsurance.verdict, 'self_pay', 'Small ¥800 claim with 3yr no-claim should recommend self-pay');
assert.equal(smallScratchInsurance.commercialBase, 5000, '3000 / 0.6 should reverse-calculate 5000 base');
assert.equal(smallScratchInsurance.years[0].ncdA, 0.6);
assert.equal(smallScratchInsurance.years[0].ncdB, 1.0);
assert.equal(smallScratchInsurance.years[1].ncdB, 0.8);
assert.equal(smallScratchInsurance.years[2].ncdB, 0.7);
assert.ok(smallScratchInsurance.total3YearExtra > smallScratchInsurance.year1Extra, '3-year extra should exceed year 1 extra');

const majorCrashInsurance = calculateInsuranceImpact({
  repairCost: 18000,
  currentCommercialPremium: 3000,
  historyId: 'no_claim_3',
  priorClaimsThisYear: 0,
  involveThirdPartyJqx: true,
  hasSevereInjury: false,
  seats: 5,
  autonomyPenaltyPct: 5
});
assert.equal(majorCrashInsurance.verdict, 'claim', 'Major ¥18,000 repair should recommend claiming insurance');
assert.ok(majorCrashInsurance.total3YearJqxDiff > 0, 'Involving 3rd party should raise JQX premium');

// 6. ICE vs EV lifecycle comparison
const comparison = calculateIceVsEvComparison('20w', 'tier2');
assert.equal(comparison.rows.length, 3);
const passatRow = comparison.rows.find((r) => r.vehicle.powertrain === 'ice');
const teslaRow = comparison.rows.find((r) => r.vehicle.powertrain === 'bev');
assert.ok(passatRow.maint4sTotal > teslaRow.maint4sTotal, 'ICE 60,000km maintenance should exceed BEV');

console.log('✅ All calculation engine unit tests passed!');
