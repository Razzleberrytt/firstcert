// Reported progress is evidence based: planning is not completion.
const PHASES = Object.freeze({ NOT_STARTED: 0, IN_PROGRESS: 25, IMPLEMENTED: 50, VALIDATED: 75, MERGED: 100 });

export function percentForStage(stage) {
  if (!(stage in PHASES)) throw new RangeError("Unknown completion stage");
  return PHASES[stage];
}

export function estimateRemainingHours(estimateHours, spentHours) {
  if (![estimateHours, spentHours].every((value) => Number.isFinite(value) && value >= 0)) {
    throw new RangeError("Hours must be finite, nonnegative numbers");
  }
  return Math.max(0, Math.round((estimateHours - spentHours) * 10) / 10);
}

export function isOverTimebox(estimateHours, spentHours) {
  if (!(estimateHours > 0) || !Number.isFinite(spentHours) || spentHours < 0) {
    throw new RangeError("Valid positive estimate and nonnegative time required");
  }
  return spentHours >= estimateHours * 2;
}

