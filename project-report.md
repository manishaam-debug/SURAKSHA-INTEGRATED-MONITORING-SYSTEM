# SURAKSHA – An Integrated Monitoring System

## 1. Title
SURAKSHA – An Integrated Monitoring System. Tagline: Smart Monitoring. Safer Communities.

## 2. Abstract
SURAKSHA is a web-based prototype that simulates continuous monitoring of water tanks and manholes. It detects threshold crossings in simulated readings, raises alerts and keeps exportable records. No hardware is used and no real-world measurements are claimed.

## 3. Introduction
Water quality deterioration and hazardous gases in manholes are hard to detect without continuous monitoring. This project demonstrates the software side of such a system using simulated sensors.

## 4. Problem statement
"Unmonitored water and sanitation infrastructure endangers public health and safety. Water tanks suffer undetected quality deterioration, while manholes expose sanitation workers to hazardous gases without real-time monitoring. This gap demands continuous, cross-environment monitoring to safeguard water quality, protect workers, and enable timely detection and emergency response."

## 5. Existing system
Water tanks and manholes are commonly checked by periodic manual inspection or spot sampling. Problems may be found late, and workers may enter manholes without continuous gas information.

## 6. Proposed system
One dashboard that monitors both environments, evaluates readings against configurable thresholds, alerts automatically and records history.

## 7. Objectives
Unified dashboard; simulated live data; automatic alerts with acknowledgement; persistent history; CSV reporting.

## 8. System architecture
Simulation engine, threshold evaluator, alert manager, LocalStorage persistence and view layer, as described in `system-architecture.md`.

## 9. Module descriptions
Dashboard, Water Monitoring, Manhole Safety, Alert Management, Monitoring History, Reports, plus the live simulation controls (pause, resume, demo alert, reset).

## 10. Technologies used
HTML5, CSS3, vanilla JavaScript, Chart.js 4.4.1, LocalStorage.

## 11. Working methodology
Every 5 seconds the engine produces a reading for each parameter of each asset. Each reading is classified Normal, Warning or Critical. An abnormal reading creates an alert unless one is already active for that asset and parameter; severity can escalate. When readings return to normal the alert is marked resolved. Users can acknowledge alerts. State is saved after every cycle.

## 12. Implementation
The code is in `index.html`, `css/style.css` and `js/app.js`. Thresholds (illustrative): pH 6.5–8.5; turbidity warning 5 NTU, critical 10 NTU; oxygen normal about 19.5–23.5 %; H2S warning 1 ppm, critical 10 ppm; CH4 warning 10 %LEL, critical 20 %LEL. All can be edited in Alert Management.

## 13. Results and discussion
This prototype produces no experimental results. Simulated readings only show that the software detects threshold crossings, raises each alert once, supports acknowledgement and exports records. Observed behaviour reflects the simulation settings, not real conditions.

## 14. Limitations
Simulated data; illustrative thresholds; pH, turbidity and temperature do not establish water potability; not a certified gas detector; browser-only storage; no authentication or notifications.

## 15. Future scope
Real sensors (for example ESP32 with calibrated gas and water sensors), backend and database, SMS/email alerts, role-based access, geographic asset map.

## 16. Conclusion
SURAKSHA demonstrates an integrated, alert-driven approach to monitoring water and sanitation assets and provides a base for future integration with real, certified sensing hardware.

## 17. References
1. United Nations, Sustainable Development Goals 3, 6, 9 and 11, https://sdgs.un.org/goals
2. Chart.js documentation, https://www.chartjs.org/docs/
3. World Health Organization, Guidelines for Drinking-water Quality (for general context on water-quality parameters).
4. Occupational safety agency guidance on confined-space entry (consult the applicable national standard).
