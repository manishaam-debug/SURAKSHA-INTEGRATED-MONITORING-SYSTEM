# SURAKSHA – Run, GitHub, Demo, Script, Q&A

## Run
1. Open the `SURAKSHA` folder. 2. Double-click `index.html` (Google Chrome). 3. Stay online once so Chart.js loads.

## GitHub setup
```
cd SURAKSHA
git init
git add .
git commit -m "SURAKSHA – An Integrated Monitoring System"
git branch -M main
git remote add origin https://github.com/<your-username>/SURAKSHA.git
git push -u origin main
```
Create the empty `SURAKSHA` repository on github.com first. Optional: Settings > Pages > deploy from `main` for a live link.

## Demonstration checklist
- [ ] Dashboard shows 2 tanks, 2 manholes, status, clock, "SIMULATED DATA" badge
- [ ] Click all six sidebar items
- [ ] Water page: cards and 3 charts update every 5 s
- [ ] Manhole page: red safety disclaimer, 4 charts
- [ ] Press Pause, then Resume
- [ ] Press Demo alert: banner appears, alert listed
- [ ] Acknowledge from banner and from Alert Management
- [ ] Edit a threshold, save, watch status change
- [ ] History: filter by asset, export both CSV files
- [ ] Reports: totals and per-asset table
- [ ] Reload page: data persists. Press Reset: data clears

## Presentation script (about 3 minutes)
"Good morning. Our project is SURAKSHA, an integrated monitoring system, tagline: Smart Monitoring. Safer Communities. The problem: water tanks can deteriorate unnoticed, and sanitation workers can meet hazardous gases in manholes with no real-time warning. SURAKSHA brings both environments into one dashboard. We had no hardware, so the sensors are simulated, and every screen says so. Every five seconds new readings are generated for two tanks and two manholes. Tanks report pH, turbidity and temperature; manholes report oxygen, hydrogen sulfide, methane and temperature. When a reading crosses a threshold, SURAKSHA raises one alert per condition, shows an emergency banner, and lets the operator acknowledge it. [Press Demo alert.] History is stored in the browser and exported as CSV, and the report page summarises readings and alerts. It supports SDGs 3, 6, 9 and 11. This is a demonstration, not a certified safety instrument; next we would connect real calibrated sensors. Thank you."

## Likely faculty questions
- **Is the data real?** No. It is simulated and labelled so; no hardware is connected.
- **Can it be used to allow manhole entry?** No. It is not a certified instrument; approved confined-space procedures apply.
- **Why vanilla JavaScript?** No installation or backend, so it runs by opening one file.
- **How are duplicate alerts avoided?** One active alert per asset and parameter; it escalates and resolves instead of repeating.
- **Where is data stored?** Browser LocalStorage; the latest 1,500 readings are kept.
- **How would real sensors connect?** A microcontroller such as ESP32 would send readings via HTTP/MQTT to a backend, replacing the simulator.
- **Do pH and turbidity prove water is safe?** No. They are only indicators; drinking-water safety needs full testing.
- **Where do thresholds come from?** They are illustrative and editable, not regulatory values.
