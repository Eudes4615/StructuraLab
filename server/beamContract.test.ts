import assert from 'node:assert/strict';
import test from 'node:test';
import { executeSimulationContract } from './beamContract.ts';

function ss01Request(overrides: Record<string, unknown> = {}) {
  return {
    schema_version: '1.0',
    simulation_id: 'ss-01-test',
    model: {
      type: 'beam_2d_euler_bernoulli',
      support_configuration: 'simply_supported',
      geometry: { length: { value: 6, unit: 'm' } },
      material: { young_modulus: { value: 200e9, unit: 'Pa' } },
      section: { second_moment_of_area: { value: 8e-5, unit: 'm^4' } },
    },
    loads: [
      {
        id: 'P1',
        type: 'point_force',
        magnitude: { value: 12000, unit: 'N' },
        position: { value: 3, unit: 'm' },
      },
    ],
    ...overrides,
  };
}

test('SS-01 midspan point force matches exact reference values', () => {
  const outcome = executeSimulationContract(ss01Request({ solver: { method: 'analytical', sample_count: 5 } }));
  assert.equal(outcome.httpStatus, 200);
  assert.equal(outcome.body.status, 'ok');
  if (outcome.body.status !== 'ok') return;

  assert.equal(outcome.body.reactions[0].value, 6000);
  assert.equal(outcome.body.reactions[1].value, 6000);
  assert.equal(outcome.body.extrema.max_abs_moment.value, 18000);
  assert.ok(Math.abs(outcome.body.extrema.max_abs_deflection.value - 0.003375) < 1e-12);
  assert.equal(outcome.body.validation.state, 'valid');
  assert.equal(outcome.body.diagrams.deflection.length, 5);
  const jump = outcome.body.diagrams.shear_force.find((p) => p.x.value === 3);
  assert.ok(jump && 'left_value' in jump);
  assert.equal(jump.left_value, 6000);
  assert.equal(jump.right_value, -6000);
});

test('C-01 cantilever point force at free end retains valid boundary state and V(L)=P', () => {
  const outcome = executeSimulationContract({
    schema_version: '1.0',
    simulation_id: 'c-01-test',
    model: {
      type: 'beam_2d_euler_bernoulli',
      support_configuration: 'cantilever',
      geometry: { length: { value: 3, unit: 'm' } },
      material: { young_modulus: { value: 200e9, unit: 'Pa' } },
      section: { second_moment_of_area: { value: 8e-5, unit: 'm^4' } },
    },
    loads: [
      {
        id: 'Pc',
        type: 'point_force',
        magnitude: { value: 5000, unit: 'N' },
        position: { value: 3, unit: 'm' },
      },
    ],
  });
  assert.equal(outcome.httpStatus, 200);
  assert.equal(outcome.body.status, 'ok');
  if (outcome.body.status !== 'ok') return;

  assert.equal(outcome.body.validation.state, 'valid');
  assert.equal(outcome.body.reactions[0].value, 5000);
  assert.equal(outcome.body.reactions[1].value, 15000);
  assert.ok(Math.abs(outcome.body.extrema.max_abs_deflection.value - 0.0028125) < 1e-12);
  const tipShear = outcome.body.diagrams.shear_force[outcome.body.diagrams.shear_force.length - 1];
  assert.ok('value' in tipShear && tipShear.value === 5000);
});

test('Structural errors return HTTP 422 INVALID_REQUEST while business errors return HTTP 200', () => {
  const unknownField = executeSimulationContract(ss01Request({ extra_field: true }));
  assert.equal(unknownField.httpStatus, 422);
  assert.equal(unknownField.body.status, 'error');
  if (unknownField.body.status === 'error') {
    assert.equal(unknownField.body.error.code, 'INVALID_REQUEST');
  }

  const badLength = executeSimulationContract({
    ...ss01Request(),
    model: {
      ...ss01Request().model,
      geometry: { length: { value: -1, unit: 'm' } },
      material: {},
    },
  });
  assert.equal(badLength.httpStatus, 200);
  assert.equal(badLength.body.status, 'error');
  if (badLength.body.status === 'error') {
    assert.equal(badLength.body.error.code, 'INVALID_GEOMETRY');
  }

  const missingE = executeSimulationContract({
    ...ss01Request(),
    model: {
      ...ss01Request().model,
      material: {},
    },
  });
  assert.equal(missingE.httpStatus, 200);
  assert.equal(missingE.body.status, 'error');
  if (missingE.body.status === 'error') {
    assert.equal(missingE.body.error.code, 'MISSING_MATERIAL');
  }

  const unsupported = executeSimulationContract({
    ...ss01Request(),
    model: {
      ...ss01Request().model,
      type: 'truss_2d',
    },
  });
  assert.equal(unsupported.httpStatus, 200);
  assert.equal(unsupported.body.status, 'error');
  if (unsupported.body.status === 'error') {
    assert.equal(unsupported.body.error.code, 'UNSUPPORTED_MODEL');
  }
});
