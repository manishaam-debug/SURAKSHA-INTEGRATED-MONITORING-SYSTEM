# SURAKSHA – An Integrated Monitoring System
**Smart Monitoring. Safer Communities.**

> **Safety notice:** This is a software demonstration prototype, not a certified gas detection or confined-space safety instrument. Never use simulated readings to authorise manhole entry. Follow approved confined-space safety procedures and certified monitoring protocols.

## Abstract
SURAKSHA is a browser-based prototype that simulates IoT monitoring of two environments in one platform: water tank quality and manhole gas safety. It generates simulated readings every 5 seconds, detects threshold crossings, raises acknowledgeable alerts, stores history in LocalStorage and exports CSV reports. **All data is simulated; no hardware is connected.**

## Introduction
Water and sanitation infrastructure is often inspected only occasionally. SURAKSHA demonstrates how continuous monitoring and automatic alerting could close that gap, using simulated sensors in place of hardware.

## Problem statement
"Unmonitored water and sanitation infrastructure endangers public health and safety. Water tanks suffer undetected quality deterioration, while manholes expose sanitation workers to hazardous gases without real-time monitoring. This gap demands continuous, cross-environment monitoring to safeguard water quality, protect workers, and enable timely detection and emergency response."

## Objectives
- Provide one dashboard for water tanks and manholes.
- Simulate live sensor data and detect abnormal conditions automatically.
- Raise, display, acknowledge and record alerts without duplicates.
- Keep a persistent, exportable monitoring history.

## Proposed solution
A static web app (HTML, CSS, vanilla JavaScript, Chart.js) with a simulation engine that feeds four assets: Tanks T-01, T-02 and Manholes M-01, M-02.

## System architecture
Simulation engine, threshold evaluator, alert manager, LocalStorage persistence and a view layer. See `documentation/system-architecture.md`.

## Technology stack
HTML5, CSS3, vanilla JavaScript, Chart.js 4.4.1 (CDN), LocalStorage.

## Modules
1. **Dashboard** – asset counts, safe/attention counts, active alerts, overall status, latest alerts, live clock.
2. **Water Monitoring** – simulated pH, turbidity, temperature with charts. Illustrative ranges: pH 6.5–8.5; turbidity warning 5 NTU, critical 10 NTU. These parameters do not establish drinking-water safety.
3. **Manhole Safety** – simulated O2, H2S, CH4 and temperature with charts and a prominent safety disclaimer.
4. **Alert Management** – automatic alerts, severity, acknowledgement, history, editable thresholds, emergency banner.
5. **Live simulation** – 5-second updates, pause/resume, demo alert, reset.
6. **Monitoring History** – timestamped readings and alerts, asset filter, CSV export.
7. **Reports** – totals, normal vs abnormal readings, per-asset summary, CSV export.

## Features
Green/yellow/red status, duplicate-alert prevention, escalation from warning to critical, auto-resolve when readings normalise, responsive layout, LocalStorage persistence, graceful message if Chart.js cannot load.

## Installation
No installation. Download or clone the folder.

## Execution
Open `index.html` in Google Chrome. An internet connection is needed once for the Chart.js CDN; without it, everything works except the graphs.

## Troubleshooting
If the page is blank or shows a loading message, extract the whole ZIP first (do not open `index.html` from inside the ZIP viewer) and keep the `css` and `js` folders next to `index.html`.

## Limitations
Simulated data only; thresholds are illustrative; no authentication, backend, notifications or real sensor integration; storage limited to the browser (most recent 1,500 readings kept).

## Future enhancements
ESP32 sensor integration over MQTT or HTTP, calibrated sensors, backend database, SMS/email alerts, user roles, mapping of assets, offline chart bundle.

## SDG alignment
SDG 3 Good Health and Well-being; SDG 6 Clean Water and Sanitation; SDG 9 Industry, Innovation and Infrastructure; SDG 11 Sustainable Cities and Communities.
