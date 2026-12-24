# Vardiya / Shift planning studio

Local-first weekly staffing planner for small teams. Model 14 AM/PM shifts, general and lead coverage, employee availability and weekly shift limits. No account or runtime dependency.

![Actual application](docs/workspace.png)

![Verified browser walkthrough](docs/demo.gif) · [MP4](docs/demo.mp4)

## Run / Çalıştır

```sh
python -m http.server 8786 --bind 127.0.0.1
```

Open http://127.0.0.1:8786. Use the synthetic example or edit staff and demand, then calculate. Export CSV or back up/restore JSON.

## Algorithm

Exact integral min-cost max-flow: source → shift-role → employee-day → employee → sink. Unit employee-day capacity enforces one shift per day. Availability and lead qualification gate assignment edges. Employee sink edges have marginal costs 1,3,5,... up to the configured cap, minimizing sum of squared loads among maximum-coverage plans. Bellman-Ford finds shortest residual paths, including reverse edges. Missing coverage is explicit. Stable input order gives deterministic tie-breaking.

Limits: 24 staff, seven days, two shifts/day. Not a labor-law compliance tool, payroll system or proof of safe rest intervals. No overnight or minimum-rest modeling, contractual preferences, time zones or shared editing. Local storage and JSON are unencrypted; avoid confidential data on shared devices. Single-tab operation: conflicting local changes are not saved; export JSON before reloading. This is not a transactional lock.

## Test / reproduce

```sh
node --test tests/solver.test.cjs
python -m pip install playwright
python -m playwright install chromium
python tools/browser.py
```

Browser capture uses synthetic data and FFmpeg for GIF/MP4. Exhaustive small-instance tests independently compare coverage and fairness objective.

## Türkçe

Küçük ekipler için haftalık vardiya planlama stüdyosu. Çalışanların uygunlukları, sorumlu/genel görevleri ve haftalık vardiya sınırlarıyla maksimum görev kapsamı hesaplanır. Her çalışan günde en fazla bir kez atanır. Açık görevler gizlenmez. Planlar tarayıcıda yerel ve şifresiz saklanır. Hukuki çalışma süresi, dinlenme, bordro veya iş güvenliği uygunluğu denetimi yapılmaz; sonuçlar insan tarafından incelenmelidir.

MIT.

CI template: docs/ci-template.yml. The current GitHub credential lacks workflow write scope; the template is not active in Actions. Local test and browser results were verified separately.
