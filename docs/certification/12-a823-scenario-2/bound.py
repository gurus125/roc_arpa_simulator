"""
Independent bound for IMO A.823(19) 3.8.2, scenario 2, relative speed after one minute.

Written without reference to the simulator's tracker code: plain numpy. The only inputs taken from the
simulator are the noise figures (src/arpa/config.ts), the antenna rate (24 rpm, src/engine/world.ts) and the
plot times the test harness produces (one plot every 2.5 s from t = 2.5 s to t = 70 s, estimate at t = 72 s).

Model: relative position p(t) = p0 + v t (straight line, no manoeuvre), each plot p_i = p(t_i) + n_i with n_i
independent between plots (as plots.ts draws them: a fresh gaussian per scan), zero-mean gaussian with
covariance R_i = glint along the target's heading + range noise along the line of sight + bearing noise
across it. Parameters theta = (p0e, p0n, ve, vn). Fisher information I = sum H_i^T R_i^-1 H_i with
H_i = [I2, t_i I2]. Any unbiased estimator has cov >= I^-1 (Cramer-Rao). The relative speed is |v|; v is
along 090, so to first order the speed error is the east velocity error and the 95% value of |error| is
1.96 sigma_e (half-normal).
"""
import numpy as np

NM = 1852.0
OWN = np.array([0.0, 10.0])            # own ship 000 at 10 kn (e, n)
VREL = np.array([10.0, 0.0])           # relative course 090, 10 kn
VTGT = VREL + OWN                      # target true velocity: 045, 14.14 kn
HDG = np.degrees(np.arctan2(VTGT[0], VTGT[1]))  # 45.0
AT = np.array([0.0, 1.0])              # target 1 NM dead ahead at the moment of the estimate


def unit(deg):
    r = np.radians(deg)
    return np.array([np.sin(r), np.cos(r)])


def plot_cov(p, glint_nm, glint_dir_deg, sig_b_deg, sig_r_nm):
    r = np.linalg.norm(p)
    los = p / r
    across = np.array([los[1], -los[0]])
    g = unit(glint_dir_deg)
    return (glint_nm ** 2) * np.outer(g, g) + (sig_r_nm ** 2) * np.outer(los, los) \
        + (r * np.radians(sig_b_deg)) ** 2 * np.outer(across, across)


def scenario(times_s, t_est_s, glint_nm=0.016, glint_dir_deg=HDG, sig_b_deg=0.118, sig_r_nm=0.0058):
    th = np.array(times_s) / 3600.0
    tE = t_est_s / 3600.0
    pos = [AT - VREL * (tE - t) for t in th]
    covs = [plot_cov(p, glint_nm, glint_dir_deg, sig_b_deg, sig_r_nm) for p in pos]
    return th, tE, pos, covs


def crb_and_ols(th, covs):
    """sigma of the east velocity error (kn): Cramer-Rao bound (GLS) and ordinary least squares."""
    info = np.zeros((4, 4))
    for t, R in zip(th, covs):
        H = np.hstack([np.eye(2), t * np.eye(2)])
        info += H.T @ np.linalg.inv(R) @ H
    crb = np.linalg.inv(info)
    # OLS: the same straight-line fit per axis; covariance (H^T H)^-1 H^T R H (H^T H)^-1
    Hs = [np.hstack([np.eye(2), t * np.eye(2)]) for t in th]
    A = sum(H.T @ H for H in Hs)
    B = sum(H.T @ R @ H for H, R in zip(Hs, covs))
    ols = np.linalg.inv(A) @ B @ np.linalg.inv(A)
    return np.sqrt(crb[2, 2]), np.sqrt(ols[2, 2])


def monte_carlo(th, tE, pos, covs, runs=40000, seed=1):
    """OLS fit on simulated plots; 95th percentile of |relative speed error| (nonlinear speed included)."""
    rng = np.random.default_rng(seed)
    L = [np.linalg.cholesky(R) for R in covs]
    n = len(th)
    noise = np.stack([rng.standard_normal((runs, 2)) @ Li.T for Li in L], axis=1)  # runs x n x 2
    P = np.array(pos)[None, :, :] + noise
    tm = th.mean()
    dt = th - tm
    v = np.einsum("i,rij->rj", dt, P - P.mean(axis=1, keepdims=True)) / (dt @ dt)
    err = np.abs(np.linalg.norm(v, axis=1) - np.linalg.norm(VREL))
    return np.quantile(err, 0.95)


def report(label, times, t_est, **kw):
    th, tE, pos, covs = scenario(times, t_est, **kw)
    s_crb, s_ols = crb_and_ols(th, covs)
    mc = monte_carlo(th, tE, pos, covs)
    print(f"{label:<62} N={len(times):3d}  CRB 95% {1.96*s_crb:5.3f} kn  OLS 95% {1.96*s_ols:5.3f} kn  MC(OLS) 95% {mc:5.3f} kn")
    return 1.96 * s_crb


if __name__ == "__main__":
    harness = [2.5 * k for k in range(1, 29)]       # 2.5 .. 70 s, as the test harness gives
    strict = [2.5 * k for k in range(0, 25)]        # exactly 60 s of plots, 25 plots
    print("Heading of target (glint axis):", round(HDG, 1), "deg; glint east component", round(0.016 * np.cos(np.radians(45)), 5), "NM")
    print("\n1. IEC 62388 Annex E figures (as the simulator uses them), 24 rpm")
    report("harness timing: 28 plots 2.5..70 s, estimate at 72 s", harness, 72)
    report("strict one minute: 25 plots spanning 60 s", strict, 60)
    report("strict one minute, glint 30 m exactly (0.0162 NM)", strict, 60, glint_nm=30 / NM)

    print("\n2. A.823(19) appendix 3 figures as recalled (bearing sigma 0.317 deg, range sigma 0.0123 NM, glint 30 m)")
    sb = np.sqrt(0.05 ** 2 + (0.5 / np.sqrt(3)) ** 2 + (0.01 / np.sqrt(3)) ** 2 + 0.12 ** 2)
    sr = np.sqrt((20 / NM) ** 2 + (0.01 / np.sqrt(3)) ** 2)
    print(f"   combined bearing sigma {sb:.3f} deg, range sigma {sr:.4f} NM")
    report("A.823 figures, harness timing", harness, 72, glint_nm=30 / NM, sig_b_deg=sb, sig_r_nm=sr)
    report("A.823 figures, strict 60 s", strict, 60, glint_nm=30 / NM, sig_b_deg=sb, sig_r_nm=sr)
    report("simulator's original noise (0.2 deg, 0.012 NM), strict 60 s", strict, 60, sig_b_deg=0.2, sig_r_nm=0.012)

    print("\n3. Antenna rate (IEC 62388 figures, plots spanning exactly 60 s)")
    for rpm in [20, 24, 30, 40, 45, 60, 80]:
        dt = 60 / rpm
        times = [dt * k for k in range(0, int(round(60 / dt)) + 1)]
        report(f"{rpm} rpm", times, 60)

    print("\n4. Tracking time needed at 24 rpm for 0.6 kn (CRB)")
    for T in [60, 67.5, 75, 77.5, 80, 82.5]:
        times = [2.5 * k for k in range(0, int(round(T / 2.5)) + 1)]
        report(f"plots spanning {T} s", times, T)

    print("\n5. Direction of the glint axis (IEC 62388 figures, strict 60 s, 24 rpm)")
    for d in [90, 60, 45, 30, 20, 0]:
        report(f"glint along {d:03d} (angle to relative course {abs(90-d)} deg)", strict, 60, glint_dir_deg=d)

    print("\n6. Target length (glint scales with length), strict 60 s")
    for L in [200, 150, 120, 100]:
        report(f"target {L} m (glint sigma {30*L/200:.0f} m)", strict, 60, glint_nm=0.016 * L / 200)
