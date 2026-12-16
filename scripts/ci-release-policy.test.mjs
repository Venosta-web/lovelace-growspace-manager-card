import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

import { parse } from 'yaml';

const readWorkflow = async (name) =>
  parse(await readFile(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8'));

const readAction = async (name) =>
  parse(await readFile(new URL(`../.github/actions/${name}/action.yml`, import.meta.url), 'utf8'));

function publishingJobForBranch(workflow, branch) {
  const branchCondition = `github.ref == 'refs/heads/${branch}'`;
  const matches = Object.values(workflow.jobs).filter(
    (job) => job.if === branchCondition && Array.isArray(job.steps)
  );
  assert.equal(matches.length, 1, `${branch} must route to exactly one publishing job`);
  return matches[0];
}

function runCommands(job) {
  return job.steps.filter((step) => step.run).map((step) => step.run);
}

function releaseRuntimeUses(job) {
  return job.steps.filter((step) => step.uses === './.github/actions/setup-release-node');
}

test('the GitHub adapter retains only routing, validation edges, and module invocations', async () => {
  const release = await readWorkflow('release.yml');
  const lint = await readWorkflow('lint.yml');
  const releaseRuntime = await readAction('setup-release-node');

  assert.deepEqual(release.on.push.branches, ['main', 'dev']);

  const stable = publishingJobForBranch(release, 'main');
  assert.deepEqual(
    stable.needs.map((jobName) => release.jobs[jobName].uses),
    [
      './.github/workflows/lint.yml',
      './.github/workflows/test.yml',
      './.github/workflows/contract-fixture.yml',
      './.github/workflows/e2e-frontend.yaml',
    ],
    'stable publishing keeps every explicit validation edge'
  );
  assert.equal(
    stable.if,
    "github.ref == 'refs/heads/main'",
    'the branch condition must retain GitHub default successful-needs behavior'
  );
  assert.equal(stable['continue-on-error'], undefined);
  assert.deepEqual(runCommands(stable), ['npm run publishing:publish -- stable']);

  const prerelease = publishingJobForBranch(release, 'dev');
  assert.equal(prerelease.needs, undefined, 'dev prereleases stay outside stable validation');
  assert.deepEqual(runCommands(prerelease), ['npm run publishing:publish -- prerelease']);

  const verificationJobs = Object.values(lint.jobs).filter((job) =>
    runCommands(job).includes('npm run publishing:verify')
  );
  assert.equal(verificationJobs.length, 1, 'preflight enters the Publishing Interface once');

  for (const job of [stable, prerelease, verificationJobs[0]]) {
    assert.equal(
      releaseRuntimeUses(job).length,
      1,
      'every publishing entry uses the shared runtime'
    );
  }
  assert.equal(releaseRuntime.runs.steps[0].with['node-version'], '22');
  assert.equal(releaseRuntime.runs.steps[0].with.cache, 'npm');
});

test('the public demo deploys only after a successful stable release', async () => {
  const release = await readWorkflow('release.yml');
  const demo = await readWorkflow('demo.yaml');

  assert.equal(
    demo.on.push,
    undefined,
    'an independent main push must not deploy before stable publishing finishes'
  );
  assert.ok('workflow_call' in demo.on, 'the stable release can call the demo workflow');
  assert.deepEqual(demo.on.pull_request.branches, ['main']);

  const deployment = release.jobs['deploy-demo'];
  assert.equal(deployment.if, "github.ref == 'refs/heads/main'");
  assert.equal(deployment.needs, 'stable-release');
  assert.equal(deployment.uses, './.github/workflows/demo.yaml');

  assert.equal(demo.jobs.deploy.needs, 'build');
  assert.equal(
    demo.jobs.deploy.if,
    "github.event_name != 'pull_request'",
    'pull requests verify the assembled demo without publishing Pages'
  );
});

test('HACS and Marketplace update checks follow publishing on both channels and gate neither', async () => {
  const release = await readWorkflow('release.yml');
  const check = await readWorkflow('hacs-update-check.yaml');

  const job = release.jobs['hacs-update-check'];
  assert.deepEqual(
    job.needs,
    ['prerelease', 'stable-release'],
    'the check runs after whichever channel published'
  );
  assert.equal(job.uses, './.github/workflows/hacs-update-check.yaml');

  // A job cannot both depend on publishing and hold it up, and nothing else
  // may depend on this one either — ADR-0025 keeps the dev prerelease path
  // free of validation edges, and an update check is not a release gate.
  for (const [name, other] of Object.entries(release.jobs)) {
    if (name === 'hacs-update-check') continue;
    const needs = other.needs === undefined ? [] : [other.needs].flat();
    assert.ok(!needs.includes('hacs-update-check'), `${name} must not wait on the update check`);
  }
  assert.equal(release.jobs.prerelease.needs, undefined);
  assert.equal(job['continue-on-error'], undefined, 'a broken update graph reports red');

  // Only a publish that produced a tag is worth checking: the extra Release
  // run every publish triggers with its cleanup push produces none.
  assert.equal(
    job.if,
    'always() && (needs.prerelease.outputs.tag || needs.stable-release.outputs.tag)'
  );
  assert.equal(
    job.with.tag,
    '${{ needs.prerelease.outputs.tag || needs.stable-release.outputs.tag }}'
  );
  for (const channel of ['prerelease', 'stable-release']) {
    assert.equal(
      release.jobs[channel].outputs.tag,
      '${{ steps.publish.outputs.tag }}',
      `${channel} reports the tag it published`
    );
  }

  assert.equal(check.on.push, undefined, 'the check never runs outside a publish');
  assert.ok('workflow_call' in check.on, 'the release workflow calls it');
  assert.equal(check.on.workflow_call.inputs.tag.required, true);
  const { strategy, steps } = check.jobs['hacs-update-check'];
  assert.equal(strategy['fail-fast'], false, 'one replay failing must not cancel the other');
  assert.deepEqual(
    strategy.matrix.include.map(({ manager, 'ha-version': version, artifact }) => [
      manager,
      version,
      artifact,
    ]),
    [
      ['HACS', '2026.10.2', 'hacs-update-check'],
      ['Marketplace', '2026.12.1', 'marketplace-update-check'],
    ]
  );
  const replay = steps.find((step) => step.env?.HA_VERSION);
  assert.equal(replay.env.HA_VERSION, '${{ matrix.ha-version }}');
  assert.match(replay.run, /^\s*image: ghcr\.io\/home-assistant\/home-assistant:\$HA_VERSION$/m);
});

test('superseded prereleases are pruned after publishing on both channels', async () => {
  const release = await readWorkflow('release.yml');
  const window = await readWorkflow('release-window.yml');

  const job = release.jobs['release-window'];
  assert.deepEqual(job.needs, ['prerelease', 'stable-release']);
  assert.equal(
    job.if,
    'always() && (needs.prerelease.outputs.tag || needs.stable-release.outputs.tag)'
  );
  assert.equal(job.uses, './.github/workflows/release-window.yml');
  for (const [name, other] of Object.entries(release.jobs)) {
    const needs = other.needs === undefined ? [] : [other.needs].flat();
    assert.ok(!needs.includes('release-window'), `${name} must not wait on the prune`);
  }

  assert.ok('workflow_call' in window.on, 'the release workflow calls it');
  assert.equal(window.on.workflow_dispatch.inputs.dry_run.default, true);
  const [prune] = runCommands(window.jobs['release-window']);
  assert.equal(prune, 'node scripts/run-release-window.mjs $DRY_RUN');
});

test('no workflow waits on a release event, which a GITHUB_TOKEN publish never raises', async () => {
  // semantic-release publishes with GITHUB_TOKEN, and events that token raises
  // start no workflow. cleanup.yml listened for `release: published` and
  // silently stopped running, which is how #975 came to exist.
  const names = (await readdir(new URL('../.github/workflows/', import.meta.url))).filter((name) =>
    /\.ya?ml$/.test(name)
  );
  for (const name of names) {
    const workflow = await readWorkflow(name);
    const triggers = typeof workflow.on === 'string' ? [workflow.on] : Object.keys(workflow.on);
    assert.ok(!triggers.includes('release'), `${name} must not trigger on release events`);
  }
});

test('the PR build the HACS validator judges is the release build', async () => {
  const lint = await readWorkflow('lint.yml');
  const demo = await readWorkflow('demo.yaml');

  // The validator refuses an unminified bundle, and a plain `npm run build` is
  // one, so a job that validates must build the way publishing does.
  const validating = Object.values(lint.jobs).filter((job) =>
    runCommands(job).includes('npm run validate:hacs-release')
  );
  assert.equal(validating.length, 1, 'one PR job validates the HACS release layout');
  const commands = runCommands(validating[0]);
  const build = commands.indexOf('npm run build:release');
  assert.ok(build !== -1, 'the validated bundle is built with build:release');
  assert.ok(build < commands.indexOf('npm run validate:hacs-release'), 'and built before it');
  assert.ok(!commands.includes('npm run build'), 'no development build replaces it');

  // The public demo is release output and loads the same bundle a dashboard does.
  const demoBuild = runCommands(demo.jobs.build).join('\n');
  assert.match(demoBuild, /^npm run build:release$/m);
});

test('the release build is held to the bundle budget, and a PR to its base branch', async () => {
  const lint = await readWorkflow('lint.yml');

  const judging = Object.values(lint.jobs).filter((job) =>
    runCommands(job).some((command) => command.includes('npm run budget:bundle'))
  );
  assert.equal(judging.length, 1, 'one PR job judges the bundle budget');
  const commands = runCommands(judging[0]);
  const budget = commands.findIndex((command) => command.includes('npm run budget:bundle'));
  assert.ok(
    commands.indexOf('npm run build:release') < budget,
    'the budget judges the release build, built before it'
  );

  // Without the base branch's budget file a raised limit cannot be told from an
  // unchanged one, so the changelog rule would never fire.
  const step = judging[0].steps.find((candidate) => candidate.run === commands[budget]);
  assert.equal(step.env.BASE_REF, '${{ github.base_ref }}');
  assert.match(step.run, /git fetch .*origin .*\$BASE_REF/);
  assert.match(step.run, /npm run budget:bundle -- --base "origin\/\$BASE_REF"/);
});
