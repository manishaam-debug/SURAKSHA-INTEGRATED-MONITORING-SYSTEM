# SURAKSHA – System Architecture

```
 Simulation engine (every 5 s) ──► Threshold evaluator ──► Alert manager
          │                               │                    │
          └──────────────► State object ◄─┴────────────────────┘
                              │   ▲
                   LocalStorage   └── user actions (pause, demo, reset, acknowledge, thresholds)
                              ▼
        View layer: Dashboard | Water | Manhole | Alerts | History | Reports (+ Chart.js)
```

- **Simulation engine** – mean-reverting random walk per parameter, with occasional excursions beyond thresholds. All output is labelled simulated.
- **Threshold evaluator** – maps each reading to Normal (0), Warning (1) or Critical (2) using editable limits.
- **Alert manager** – keeps one active alert per asset and parameter, escalates severity, marks resolution, tracks acknowledgement.
- **Persistence** – a single LocalStorage key (`suraksha_state_v1`) holds limits, readings (max 1,500), alerts and current values.
- **View layer** – sidebar navigation re-renders views; charts update in place every tick.
- **Assets** – T-01, T-02 (pH, turbidity, temperature); M-01, M-02 (O2, H2S, CH4, temperature).
