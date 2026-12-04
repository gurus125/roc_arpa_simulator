# ROC / ARPA radar simulator

**Note 12: IMO A.823(19) 3.8.2, scenario 2, relative speed after one minute**

Version 0.7.0 (drafted on 0.6.0), 30 Nov 2026. **DRAFT FOR REVIEW.**

Training simulator, not type approved, not for navigation.

---

## 1. Summary

IMO A.823(19) 3.8.2 asks for the relative speed of scenario 2 to be within 0.6 kn (95%) after one
minute of steady-state tracking. The simulator gives **0.75 kn** (6000 runs). With the sensor errors it
uses (IEC 62388 Annex E, glint 30 m along a 200 m target) and one plot per antenna turn at 24 rpm, the
**best any unbiased estimator can do is 0.76 kn** with the plots the test gives it (0.90 kn with
exactly 60 s of plots). The tracker already reaches that bound; no change of estimator can meet
0.6 kn without changing the sensor errors, the antenna rate or the tracking time. The tracker has
**not** been changed. The deviation stays recorded and held (not loosened) in the test.

## 2. The requirement

A.823(19) 3.8.2 and appendix 2, scenario 2: own ship 000° at 10 kn; target 1 NM dead ahead,
relative course 090°, relative speed 10 kn (so the target steers 045° at 14.1 kn). After 1 minute of
steady-state tracking, 95% values: relative course 7°, **relative speed 0.6 kn**; no CPA figure.
The accuracy figures are stated to rest on the sensor errors of appendix 3 of the resolution.

## 3. The simulator's result

Test harness `tests/imo-arpa.test.ts`: the target is acquired 12 s before the scenario's minute
starts, so the estimate taken 72 s after acquisition uses **28 plots, from 2.5 s to 70 s (67.5 s)**.
The adaptive window never restarted (0 restarts in 6000 runs), so every plot is in the fit.

| Runs | 95% relative speed error | sigma of east / north relative-velocity error |
|------|--------------------------|-----------------------------------------------|
| 120 (the test's seeds) | 0.86 kn | - |
| 6000 (50 blocks of 120) | **0.750 kn** | 0.388 / 0.424 kn |

The 95% value of a block of 120 runs (the test's size) ranged from 0.63 to 0.90 kn; all 50 blocks
were above 0.6 kn. The other eleven 1-minute figures and all the 3-minute figures of the four
scenarios are met (scenario 2 after 3 minutes: 0.21 kn against 0.3 kn).

Reproduce: `docs/certification/12-a823-scenario-2/sim-runs.ts` (instructions in its header).

## 4. The theoretical bound

### 4.1 Model

- Straight-line relative motion `p(t) = p0 + v t`; each plot is `p(t_i) + n_i`.
- Noise as `src/arpa/plots.ts` draws it: a fresh, independent gaussian on every scan for
  - glint: sigma 0.016 NM (30 m) along the **target's heading** (045°), none across it;
  - range: sigma 0.0058 NM along the line of sight (about north here);
  - bearing: sigma 0.118° across the line of sight, i.e. 0.00206 NM at 1 NM (about east here).
- Antenna 24 rpm (`src/engine/world.ts`), one plot per turn (2.5 s).
- The relative velocity is along 090°, so to first order the relative-speed error is the **east**
  velocity error, a gaussian; the 95% value of its absolute size is 1.96 sigma.

### 4.2 Hand calculation

East noise of one plot:

    sigma_e = sqrt( (0.016 x cos 45°)² + (1.0 x 0.118° x pi/180)² )
            = sqrt( 0.011314² + 0.002060² ) = 0.011500 NM

For N plots spaced dt apart, the least-squares slope has variance sigma² / Sxx, with
`Sxx = dt² N (N² - 1) / 12`:

| Plots used | Sxx (s²) | sigma_v = sigma_e / (sqrt(Sxx)/3600) | 95% (1.96 sigma_v) |
|------------|----------|--------------------------------------|--------------------|
| 28 plots, 2.5 s to 70 s (the test) | 11418.75 | 0.387 kn | **0.759 kn** |
| 25 plots spanning exactly 60 s | 8125 | 0.459 kn | **0.900 kn** |

For 0.6 kn, sigma_v must be 0.306 kn or less, so `sqrt(Sxx)` at least 135 s: at 24 rpm that is 33
plots, **80 s of plots**.

### 4.3 Why no estimator does better

Every plot has (very nearly) the same 2 x 2 noise covariance and the same design (`[1, t]` for each
axis). For that case the generalised (weighted) least-squares estimate equals ordinary least squares,
and it reaches the Cramer-Rao bound for gaussian noise: **no unbiased estimator has a smaller
variance**. A Kalman or alpha-beta filter on constant-velocity motion with no prior on the velocity
gives the same answer at best (it converges to least squares with zero process noise; with process
noise, as it needs to follow manoeuvres, it is worse). Only an estimator that assumes something about
the target's velocity beforehand (a prior, i.e. a bias toward an answer) could show a smaller spread,
and that would be tuning to the test.

The full Fisher-information calculation, with the exact geometry of every plot, and an independent
Monte Carlo of the plain least-squares fit (40 000 runs, the speed worked out exactly, not linearised)
agree with the hand values:

| Case (IEC 62388 Annex E noise, 24 rpm) | CRB 95% | Monte Carlo 95% |
|----------------------------------------|---------|-----------------|
| test timing: 28 plots, 67.5 s | 0.761 kn | 0.758 kn |
| strict one minute: 25 plots, 60 s | 0.901 kn | 0.903 kn |

The simulator's 0.750 kn and its east sigma of 0.388 kn (bound 0.387 kn) show the tracker is **at**
the bound; the new test `scenario 2 after one minute: the tracker is at the least-squares
(Cramer-Rao) limit` checks this against the hand value.

Reproduce: `python3 docs/certification/12-a823-scenario-2/bound.py` (numpy; about 10 s).

## 5. Why the figures differ

### 5.1 Sensor errors: A.823 appendix 3 against IEC 62388 Annex E

The simulator now uses the IEC 62388 Annex E figures (`src/arpa/config.ts`, `docs/IEC-CHECK.md`).
A.823(19) appendix 3 lists the same kinds of error. Its text could **not** be checked in this
session (the IMO site was not reachable from the build environment, and the repository holds no copy);
the figures below are as generally quoted for A.823 appendix 3 / IEC 60872-1 and **must be checked
against the IMO text before this note is sent**:

| Error | A.823 appendix 3 (as quoted, to check) | IEC 62388 Annex E (simulator) |
|-------|----------------------------------------|-------------------------------|
| Glint | sigma 30 m along a 200 m target | the same |
| Beam shape | sigma 0.05° | the same |
| Antenna backlash | ±0.5° rectangular | ±0.05° |
| Bearing quantisation | ±0.01° rectangular | ±0.1° |
| Bearing encoder | - | sigma 0.03° |
| Gyro | 0.5° calibration, sigma 0.12° | sigma 0.08° |
| Pulse shape (range) | sigma 20 m | sigma 0.66 m |
| Range quantisation | ±0.01 NM rectangular | the same |
| Roll/pitch | 10° roll: 0.22° mean, zero at relative bearings 0/90/180/270 | the same |

Combined, the A.823 figures give a bearing sigma of about 0.32° and a range sigma of about 0.012 NM,
**larger** than the simulator's 0.118° and 0.0058 NM. In scenario 2 the term that matters is glint,
which is the same in both. With the A.823 figures the bound is **0.85 kn** (test timing) or **1.00 kn**
(60 s); with the simulator's first noise (0.2°, 0.012 NM) 0.93 kn (60 s). Going back to the A.823
figures would make scenario 2 worse, not better. Roll/pitch error is zero for a target dead ahead, and
calibration errors are constant and do not affect a relative speed.

### 5.2 What A.823's 0.6 kn would need

With the same error figures, the bound reaches 0.6 kn only if one of the assumptions behind the
simulation differs from A.823's own (unstated) ones:

| Assumption | Needed for 0.6 kn (CRB, 60 s) |
|------------|-------------------------------|
| Antenna rate (plots per minute) | about **60 rpm** (0.59 kn); 24 rpm 0.90, 30 rpm 0.82, 40 rpm 0.72, 45 rpm 0.68 |
| Tracking time with plots, 24 rpm | about **80 s** (0.595 kn); 67.5 s 0.76, 75 s 0.65 |
| Direction of glint relative to the relative course 090° | more than about **63°** off it (glint along 030°: 0.65; 020°: 0.46; along the line of sight 000°: 0.17). Along the target's heading 045° (the simulator, and appendix 3's "along the length of the target") gives 0.90 |
| Target length (glint scaled with length) | about **130 m** or less (120 m: 0.56 kn); 200 m 0.90 |
| Glint correlated from scan to scan | correlated glint only makes it worse; the simulator's independent glint is the most favourable case |

A.823 states neither the antenna rate nor how its figures were derived. The likeliest explanations are
that its derivation took the glint differently (e.g. along the line of sight, or with a shorter
target), more plots per minute, or a longer effective tracking time. None of these can be adopted here
without departing from the standard's own words or from IEC 62388 Annex E.

### 5.3 The later standard

IEC 62388 (implementing IMO MSC.192(79), which supersedes A.823 for radars installed from 1 July
2008) replaced the four A.823 scenarios with its own test scenarios. The simulator meets every
1-minute and 3-minute figure of IEC 62388 TT scenario 1 with the Annex E errors, and TT scenarios 2 to 5
(`docs/IEC-CHECK.md`, `tests/iec.test.ts`, `tests/iec-tt.test.ts`).

## 6. What was tried

| Option | Result |
|--------|--------|
| Better estimator (Kalman, alpha-beta, weighted least squares) | No gain possible: the present least-squares fit is already at the Cramer-Rao bound (section 4.3). Not implemented |
| Weighting by the glint direction (the residual scatter shows the target's heading) | Same design and covariance for every plot: weighted = ordinary least squares. Removing the across-heading part leaves the along-heading part, whose east share alone is 0.38 kn sigma. No useful gain |
| Timing within the first minute | Checked: plots are time-stamped at their scan, the fit is evaluated at the time of the estimate, no plot is lost (28 of 28), the adaptive window never restarts. Nothing to correct |
| Using fewer sensor errors / less glint | Not allowed (and it would no longer be Annex E) |
| Faster antenna or longer acquisition lead in the test | Would be tuning to the test; not done |

Nothing in `src/` was changed. One test was added (the tracker is at the bound) and the comment on the
known deviation corrected (0.75 kn, not 0.8). No test was loosened.

## 7. Proposed statement to DNV

> A.823(19) 3.8.2, scenario 2, relative speed after 1 minute: **not met**. The simulator gives
> 0.75 kn (95%, 6000 runs) against 0.6 kn. The simulator's sensor errors are those of IEC 62388
> Annex E, with glint of 30 m along a 200 m target as in A.823(19) appendix 3, and its radar turns at
> 24 rpm. With these errors a straight-line fit through the plots of one minute is the best unbiased
> estimator, and its 95% limit is 0.76 kn with the plots available in the test (0.90 kn with exactly
> 60 s); the simulator's tracker reaches this limit. The 0.6 kn of A.823 can only be reached with
> about 60 rpm, about 80 s of plots, a smaller or differently directed glint, or a target of about
> 130 m or less. The other 11 one-minute figures and all three-minute figures of A.823(19) are met, as
> are the tracking accuracy figures of IEC 62388 TT scenario 1 and TT scenarios 2 to 5. The simulator
> is a training tool; it is not type approved and is not for navigation.

## 8. Open points for review

1. Check the A.823(19) appendix 3 figures in section 5.1 against the IMO text.
2. Decide whether A.823(19) scenario 2 is still to be claimed at all, given that IEC 62388 /
   MSC.192(79) superseded it.
3. The 0.9 kn hold in `tests/imo-arpa.test.ts` uses fixed seeds (0.86 kn). Over 50 blocks of 120 runs
   the block value reached 0.90 kn at most: the hold is not loose, but it would be at its edge if the
   seeds changed.

## Files

- `docs/certification/12-a823-scenario-2/bound.py`: Cramer-Rao bound, least-squares covariance and an
  independent Monte Carlo, with the sensitivity tables of section 5.2.
- `docs/certification/12-a823-scenario-2/sim-runs.ts`: the scenario run through the simulator for many runs.
- `tests/imo-arpa.test.ts`: the four scenarios; the tracker-at-the-bound check.
