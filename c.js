/* =====================================================
   AgroSmart — c.js  |  Full Dashboard Backend Logic
   ===================================================== */

/* ─────────────────────────────────────────
   AUTH
───────────────────────────────────────── */
function handleLogin() {
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value.trim();
  const err  = document.getElementById('loginError');

  if (user === 'admin' && pass === 'admin123') {
    err.classList.add('hidden');
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    showSection('overview', document.querySelector('.nav-btn.active'));
  } else {
    err.classList.remove('hidden');
    document.getElementById('password').value = '';
  }
}

function handleLogout() {
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}

// Allow Enter key on login inputs
document.addEventListener('DOMContentLoaded', () => {
  ['username', 'password'].forEach(id => {
    document.getElementById(id)?.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleLogin();
    });
  });
});


/* ─────────────────────────────────────────
   NAVIGATION
───────────────────────────────────────── */
const pageTitles = {
  overview:   'Farm Overview',
  crop:       'Crop Advisor',
  fertilizer: 'Fertilizer Guide',
  pest:       'Pest Monitor',
  profit:     'Profit Planner',
  weather:    'Weather Desk',
};

function showSection(id, btn) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  // Show target
  document.getElementById(id)?.classList.remove('hidden');

  // Update nav active state
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  // Update topbar title
  document.getElementById('pageTitle').textContent = pageTitles[id] || 'Dashboard';
}


/* ─────────────────────────────────────────
   CROP ADVISOR
───────────────────────────────────────── */

/**
 * Crop knowledge base: keyed by soil type, then season.
 * Each entry: { name, emoji, desc, season, water, tempMin, tempMax, tags }
 */
const cropDB = {
  Sandy: {
    Kharif: { name: 'Groundnut', emoji: '🥜', desc: 'Groundnut thrives in well-drained sandy soils with warm Kharif conditions. Requires moderate rainfall and full sunlight. Excellent oil-seed crop with high market demand.', tags: ['Oil Seed', '120 Days', 'Moderate Water'], water: 'Low' },
    Rabi:   { name: 'Mustard',   emoji: '🌿', desc: 'Mustard is ideal for sandy soils in the Rabi season. It is drought-tolerant and requires cool weather during germination. A profitable oilseed and condiment crop.', tags: ['Oil Seed', '90 Days', 'Low Water'], water: 'Low' },
    Zaid:   { name: 'Watermelon', emoji: '🍉', desc: 'Watermelon grows exceptionally well in sandy loam soils with high heat. Zaid season provides optimal temperature for fruit development. High market value in summer.', tags: ['Fruit Crop', '80 Days', 'High Water'], water: 'Medium' },
  },
  Loamy: {
    Kharif: { name: 'Rice',   emoji: '🌾', desc: 'Loamy soil with good water retention makes it perfect for rice cultivation. Kharif rains provide sufficient irrigation. One of India\'s most important staple crops.', tags: ['Cereal', '150 Days', 'High Water'], water: 'High' },
    Rabi:   { name: 'Wheat',  emoji: '🌾', desc: 'Wheat flourishes in fertile loamy soils during the cool Rabi season. Requires well-distributed rainfall or irrigation. The backbone of India\'s food security.', tags: ['Cereal', '120 Days', 'Medium Water'], water: 'Medium' },
    Zaid:   { name: 'Cucumber', emoji: '🥒', desc: 'Cucumber grows rapidly in warm Zaid conditions on fertile loamy soils. High water requirement met through irrigation. Quick turnover and good market returns.', tags: ['Vegetable', '60 Days', 'High Water'], water: 'High' },
  },
  Clayey: {
    Kharif: { name: 'Cotton', emoji: '🌸', desc: 'Black cotton soil retains moisture making it ideal for cotton. Kharif rainfall supports growth without excessive irrigation. India\'s premier cash crop with strong export demand.', tags: ['Cash Crop', '180 Days', 'Medium Water'], water: 'Medium' },
    Rabi:   { name: 'Pea',    emoji: '🫛', desc: 'Peas adapt well to heavy clayey soils in the Rabi season. They fix atmospheric nitrogen, improving soil health. A nutritious vegetable with year-round market demand.', tags: ['Legume', '90 Days', 'Low Water'], water: 'Low' },
    Zaid:   { name: 'Bitter Gourd', emoji: '🫑', desc: 'Bitter gourd tolerates heavy soil and summer heat. Requires consistent moisture and trellis support. High medicinal value and growing demand in urban markets.', tags: ['Vegetable', '70 Days', 'Medium Water'], water: 'Medium' },
  },
  Black: {
    Kharif: { name: 'Soybean', emoji: '🫘', desc: 'Black cotton soil has excellent water-holding capacity perfect for soybean. A nitrogen-fixing legume that also improves soil fertility. Growing demand for oil and animal feed.', tags: ['Legume', '100 Days', 'Medium Water'], water: 'Medium' },
    Rabi:   { name: 'Chickpea', emoji: '🫘', desc: 'Chickpea (Chana) is perfectly suited for black soils in the Rabi season. It thrives in cool, dry conditions and fixes nitrogen. One of India\'s most consumed pulses.', tags: ['Pulse', '110 Days', 'Low Water'], water: 'Low' },
    Zaid:   { name: 'Sunflower', emoji: '🌻', desc: 'Sunflower is a versatile cash crop well-suited to black soils in the Zaid season. It has moderate water needs and excellent drought tolerance. High-value oilseed crop.', tags: ['Oil Seed', '90 Days', 'Medium Water'], water: 'Medium' },
  },
  Red: {
    Kharif: { name: 'Maize', emoji: '🌽', desc: 'Maize adapts well to red laterite soils with good drainage. Kharif rainfall supports rapid vegetative growth. Used for food, fodder, and industrial purposes.', tags: ['Cereal', '90 Days', 'Medium Water'], water: 'Medium' },
    Rabi:   { name: 'Tomato', emoji: '🍅', desc: 'Tomatoes perform well in well-drained red soils during the mild Rabi season. They require staking and moderate irrigation. Excellent market demand throughout the year.', tags: ['Vegetable', '80 Days', 'Medium Water'], water: 'Medium' },
    Zaid:   { name: 'Sesame', emoji: '🌱', desc: 'Sesame thrives in red soils with good drainage in the hot Zaid season. Extremely drought-tolerant and requires minimal inputs. High-value oilseed with export potential.', tags: ['Oil Seed', '80 Days', 'Low Water'], water: 'Low' },
  },
};

function getRecommendation() {
  const soil   = document.getElementById('soil').value;
  const season = document.getElementById('season').value;
  const water  = document.getElementById('water').value;
  const temp   = parseFloat(document.getElementById('temperature').value);

  if (!soil || !season || !water || !temp) {
    showToast('⚠️ Please fill in all fields before getting a recommendation.', 'warning');
    return;
  }

  if (temp < 5 || temp > 50) {
    showToast('⚠️ Temperature must be between 5°C and 50°C.', 'warning');
    return;
  }

  const cropData = cropDB[soil]?.[season];

  if (!cropData) {
    showResult('cropResult', `
      <div class="result-header">Recommendation</div>
      <div class="result-main" id="result">No Match Found</div>
      <div class="result-details" id="details">No specific crop data found for this combination. Try Loamy soil + Kharif season for common crops.</div>
    `);
    return;
  }

  // Water compatibility check
  const waterMap = { High: 3, Medium: 2, Low: 1 };
  const cropWaterNeeded = waterMap[cropData.water] || 2;
  const availableWater  = waterMap[water] || 2;
  let waterNote = '';
  if (availableWater < cropWaterNeeded) {
    waterNote = `<div class="alert-item warning" style="margin-top:12px"><i class="fa fa-exclamation-triangle"></i> Your water availability is lower than ideal. Consider drip irrigation or choose a lower-water crop.</div>`;
  }

  // Temperature note
  let tempNote = '';
  if (temp > 40) tempNote = ' High temperature detected — ensure shade nets and extra irrigation.';
  if (temp < 12) tempNote = ' Low temperature detected — protect seedlings from frost.';

  showResult('cropResult', `
    <div class="result-header">Recommended Crop for ${soil} Soil · ${season} Season</div>
    <div class="result-main">${cropData.emoji} ${cropData.name}</div>
    <div class="result-details">${cropData.desc}${tempNote}</div>
    <div class="result-tags">
      ${cropData.tags.map((t, i) => `<span class="tag ${i===1?'blue':i===2?'amber':''}">${t}</span>`).join('')}
      <span class="tag">Temp: ${temp}°C</span>
    </div>
    ${waterNote}
  `);
}


/* ─────────────────────────────────────────
   FERTILIZER GUIDE
───────────────────────────────────────── */

const fertDB = {
  Rice:      { N: { Low:'120 kg/ha', Medium:'80 kg/ha', High:'40 kg/ha' }, P: { Low:'60 kg/ha', Medium:'40 kg/ha', High:'20 kg/ha' }, K: { Low:'60 kg/ha', Medium:'40 kg/ha', High:'20 kg/ha' }, note: 'Apply N in 3 splits: 50% basal, 25% at tillering, 25% at panicle initiation.' },
  Wheat:     { N: { Low:'150 kg/ha', Medium:'100 kg/ha', High:'50 kg/ha' }, P: { Low:'75 kg/ha', Medium:'50 kg/ha', High:'25 kg/ha' }, K: { Low:'50 kg/ha', Medium:'30 kg/ha', High:'15 kg/ha' }, note: 'Apply half N and full P & K at sowing. Remaining N at first irrigation.' },
  Maize:     { N: { Low:'180 kg/ha', Medium:'120 kg/ha', High:'60 kg/ha' }, P: { Low:'80 kg/ha', Medium:'60 kg/ha', High:'30 kg/ha' }, K: { Low:'80 kg/ha', Medium:'60 kg/ha', High:'30 kg/ha' }, note: 'Apply 1/3 N at sowing, 1/3 at knee height, 1/3 at tasseling stage.' },
  Cotton:    { N: { Low:'120 kg/ha', Medium:'90 kg/ha', High:'60 kg/ha' }, P: { Low:'60 kg/ha', Medium:'40 kg/ha', High:'20 kg/ha' }, K: { Low:'60 kg/ha', Medium:'40 kg/ha', High:'20 kg/ha' }, note: 'Split N application is critical. Avoid excess N during boll formation.' },
  Groundnut: { N: { Low:'25 kg/ha', Medium:'15 kg/ha', High:'10 kg/ha' }, P: { Low:'50 kg/ha', Medium:'35 kg/ha', High:'20 kg/ha' }, K: { Low:'75 kg/ha', Medium:'50 kg/ha', High:'25 kg/ha' }, note: 'Being a legume, groundnut needs low N. Gypsum at 200 kg/ha at pegging stage boosts yield.' },
  Sugarcane: { N: { Low:'250 kg/ha', Medium:'180 kg/ha', High:'120 kg/ha' }, P: { Low:'80 kg/ha', Medium:'60 kg/ha', High:'30 kg/ha' }, K: { Low:'150 kg/ha', Medium:'100 kg/ha', High:'60 kg/ha' }, note: 'Apply N in 4-5 split doses over the season. Potassium is crucial for juice quality and cane weight.' },
};

function getFertilizer() {
  const crop = document.getElementById('fertCrop').value;
  const N    = document.getElementById('nitrogen').value;
  const P    = document.getElementById('phosphorus').value;
  const K    = document.getElementById('potassium').value;

  if (!crop || !N || !P || !K) {
    showToast('⚠️ Please select all fields.', 'warning');
    return;
  }

  const data = fertDB[crop];
  if (!data) { showToast('⚠️ Crop data not found.', 'warning'); return; }

  const levelClass = l => ({ Low: 'high', Medium: 'medium', High: 'low' }[l] || 'medium');
  const levelLabel = l => ({ Low: 'Apply More', Medium: 'Balanced', High: 'Reduce' }[l] || l);

  const nutrients = [
    { icon: 'fa-leaf',       name: 'Nitrogen (N)',   level: N, dose: data.N[N], color: '#388e3c' },
    { icon: 'fa-atom',       name: 'Phosphorus (P)', level: P, dose: data.P[P], color: '#1976d2' },
    { icon: 'fa-flask',      name: 'Potassium (K)',  level: K, dose: data.K[K], color: '#f57c00' },
  ];

  const rows = nutrients.map(n => `
    <div class="fert-item">
      <div class="fert-item-icon" style="background:${n.color}22; color:${n.color}">
        <i class="fa ${n.icon}"></i>
      </div>
      <div>
        <div class="fert-item-name">${n.name}</div>
        <div class="fert-item-dose">Recommended dose: <strong>${n.dose}</strong></div>
      </div>
      <span class="fert-item-level ${levelClass(n.level)}">${levelLabel(n.level)}</span>
    </div>
  `).join('');

  document.getElementById('fertResult').innerHTML = `
    <div class="result-header">Fertilizer Plan for ${crop}</div>
    <div class="fert-result-grid" style="margin:16px 0">${rows}</div>
    <div class="alert-item info"><i class="fa fa-info-circle"></i> <strong>Application Note:</strong> ${data.note}</div>
  `;
  document.getElementById('fertResult').classList.remove('hidden');
}


/* ─────────────────────────────────────────
   PEST MONITOR
───────────────────────────────────────── */

const pestDB = {
  Rice: {
    Humid:  { risk: 'High',   pest: 'Brown Plant Hopper',  measures: ['Apply Buprofezin 25 SC @ 1 ml/L','Drain field water for 5–7 days','Avoid excessive nitrogen fertilisation','Use light traps to monitor population'] },
    Rainy:  { risk: 'High',   pest: 'Blast Disease (Fungal)', measures: ['Spray Tricyclazole 75 WP @ 0.6 g/L','Ensure good field drainage','Avoid water-stressed conditions','Remove infected plant debris'] },
    Dry:    { risk: 'Medium', pest: 'Stem Borer',           measures: ['Apply Chlorpyrifos 20 EC @ 2.5 ml/L','Remove egg masses from leaves','Use pheromone traps','Apply carbofuran granules in early stage'] },
    Windy:  { risk: 'Low',    pest: 'Leaf Folder',          measures: ['Monitor for rolled leaves regularly','Apply Lambda-cyhalothrin if >10% damage','Encourage natural predators','Remove collateral weeds'] },
  },
  Wheat: {
    Humid:  { risk: 'High',   pest: 'Rust (Yellow / Brown)', measures: ['Apply Propiconazole 25 EC @ 1 ml/L','Sow resistant varieties (HD-2967)','Ensure balanced K nutrition','Monitor from tillering stage'] },
    Rainy:  { risk: 'Medium', pest: 'Loose Smut',           measures: ['Use certified disease-free seeds','Seed treatment with Carboxin 37.5%','Remove and burn infected spikes','Avoid seed from smut-infected fields'] },
    Dry:    { risk: 'Medium', pest: 'Aphids',               measures: ['Spray Dimethoate 30 EC @ 1.5 ml/L','Conserve natural enemies (ladybird beetles)','Use yellow sticky traps','Apply neem-based spray as preventive'] },
    Windy:  { risk: 'Low',    pest: 'Termites',             measures: ['Apply Chlorpyrifos in furrows at sowing','Ensure proper irrigation','Remove stubble and crop residue','Use termite-resistant seed dressing'] },
  },
  Maize: {
    Humid:  { risk: 'High',   pest: 'Fall Army Worm',      measures: ['Apply Spinetoram 11.7 SC @ 0.5 ml/L','Apply sand + lime mixture in whorl','Use pheromone traps for monitoring','Spray in early morning or evening'] },
    Rainy:  { risk: 'High',   pest: 'Downy Mildew',        measures: ['Use resistant hybrids','Apply Metalaxyl seed treatment','Ensure proper field drainage','Avoid dense planting'] },
    Dry:    { risk: 'Medium', pest: 'Shoot Fly',            measures: ['Early sowing recommended','Apply Imidacloprid seed treatment','Apply granular insecticide in whorl','Maintain proper field hygiene'] },
    Windy:  { risk: 'Low',    pest: 'Stem Borer',          measures: ['Apply Carbaryl 50 WP in whorls','Monitor for dead hearts in young plants','Use light traps','Remove infested plants early'] },
  },
  Cotton: {
    Humid:  { risk: 'High',   pest: 'Whitefly (Bemisia tabaci)', measures: ['Apply Thiamethoxam 25 WG @ 0.2 g/L','Use yellow sticky traps','Avoid excess nitrogen','Alternate insecticide groups to prevent resistance'] },
    Rainy:  { risk: 'Medium', pest: 'Grey Mildew',         measures: ['Spray Carbendazim 50 WP @ 1 g/L','Ensure good aeration between plants','Avoid overhead irrigation','Remove infected plant debris'] },
    Dry:    { risk: 'High',   pest: 'Thrips',              measures: ['Apply Spinosad 45 SC @ 0.3 ml/L','Avoid drought stress conditions','Use reflective mulch to repel thrips','Spray during early morning'] },
    Windy:  { risk: 'Medium', pest: 'Jassids / Leafhoppers', measures: ['Spray Dimethoate 30 EC','Install windbreaks on field borders','Monitor leaf undersides regularly','Use neem oil spray as a preventive'] },
  },
  Tomato: {
    Humid:  { risk: 'High',   pest: 'Late Blight (Phytophthora)', measures: ['Spray Mancozeb 75 WP @ 2.5 g/L every 7 days','Avoid wetting foliage during irrigation','Remove and destroy infected plants immediately','Use disease-resistant varieties'] },
    Rainy:  { risk: 'High',   pest: 'Damping Off / Root Rot',   measures: ['Treat seeds with Thiram 75 WP','Improve bed drainage','Drench soil with Copper Oxychloride solution','Avoid overwatering'] },
    Dry:    { risk: 'Medium', pest: 'Red Spider Mite',     measures: ['Spray wettable Sulphur 80 WP @ 3 g/L','Maintain adequate soil moisture','Use predatory mites for biological control','Avoid dust on leaves'] },
    Windy:  { risk: 'Low',    pest: 'Cutworm',             measures: ['Apply Chlorpyrifos dust in soil','Set up bait traps','Dig soil to expose pupae','Keep field free of weeds'] },
  },
};

function getPest() {
  const crop     = document.getElementById('pestCrop').value;
  const weather  = document.getElementById('pestWeather').value;
  const stage    = document.getElementById('pestStage').value;
  const symptoms = document.getElementById('pestSymptoms').value;

  if (!crop || !weather || !stage || !symptoms) {
    showToast('⚠️ Please fill in all fields to run pest analysis.', 'warning');
    return;
  }

  const data = pestDB[crop]?.[weather];
  if (!data) {
    showToast('⚠️ No pest data for this combination. Try a different crop/weather.', 'warning');
    return;
  }

  const riskClass = { High: 'risk-high', Medium: 'risk-medium', Low: 'risk-low' }[data.risk] || 'risk-low';
  const riskEmoji = { High: '🔴', Medium: '🟡', Low: '🟢' }[data.risk] || '🟢';
  const stageNote = stage === 'Flowering' ? ' Extra caution required during flowering — avoid harsh chemical sprays.' : '';
  const sympNote  = symptoms === 'Yes' ? ' <strong>Symptoms detected</strong> — begin treatment immediately.' : ' No visible symptoms — apply preventive measures.';

  const measures = data.measures.map(m => `
    <div class="pest-measure"><span>•</span>${m}</div>
  `).join('');

  document.getElementById('pestResultPanel').innerHTML = `
    <div class="pest-risk-display">
      <div class="pest-risk-badge ${riskClass}">${data.risk[0]}</div>
      <div>
        <div class="pest-risk-label">${riskEmoji} Risk Level: ${data.risk}</div>
        <div class="pest-risk-name">${data.pest}</div>
        <div style="color:var(--text-light);font-size:0.85rem;margin-top:4px">
          Stage: ${stage} · ${sympNote}${stageNote}
        </div>
      </div>
    </div>
    <div style="font-size:0.85rem;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-light);margin-bottom:10px">
      Recommended Control Measures
    </div>
    <div class="pest-measures">${measures}</div>
    <div class="alert-item warning" style="margin-top:16px">
      <i class="fa fa-exclamation-triangle"></i>
      Always wear protective gear when applying pesticides. Observe pre-harvest interval (PHI) guidelines.
    </div>
  `;
  document.getElementById('pestResultPanel').classList.remove('hidden');
}


/* ─────────────────────────────────────────
   PROFIT PLANNER
───────────────────────────────────────── */

// Benchmark yield & price data (₹/kg) for guidance
const cropBenchmarks = {
  Rice:      { avgYield: 2200, avgPrice: 20  },
  Wheat:     { avgYield: 3000, avgPrice: 22  },
  Maize:     { avgYield: 3500, avgPrice: 16  },
  Cotton:    { avgYield: 1800, avgPrice: 60  },
  Groundnut: { avgYield: 1500, avgPrice: 55  },
  Sugarcane: { avgYield: 40000, avgPrice: 3.5 },
};

function calculateProfit() {
  const crop      = document.getElementById('profitCrop').value;
  const area      = parseFloat(document.getElementById('landArea').value);
  const yieldKg   = parseFloat(document.getElementById('yield').value);
  const price     = parseFloat(document.getElementById('price').value);
  const inputCost = parseFloat(document.getElementById('inputCost').value);

  if (!crop || isNaN(area) || isNaN(yieldKg) || isNaN(price) || isNaN(inputCost)) {
    showToast('⚠️ Please fill in all fields correctly.', 'warning');
    return;
  }
  if (area <= 0 || yieldKg <= 0 || price <= 0) {
    showToast('⚠️ Area, yield, and price must be greater than zero.', 'warning');
    return;
  }

  const totalProduce   = area * yieldKg;            // kg
  const grossRevenue   = totalProduce * price;       // ₹
  const netProfit      = grossRevenue - inputCost;   // ₹
  const roi            = inputCost > 0 ? ((netProfit / inputCost) * 100).toFixed(1) : 'N/A';

  // Benchmark comparison
  const bench  = cropBenchmarks[crop];
  let benchNote = '';
  if (bench) {
    const yieldVsBench = ((yieldKg - bench.avgYield) / bench.avgYield * 100).toFixed(0);
    const priceVsBench = ((price - bench.avgPrice) / bench.avgPrice * 100).toFixed(0);
    const yieldStr = yieldVsBench >= 0 ? `+${yieldVsBench}% above` : `${yieldVsBench}% below`;
    const priceStr = priceVsBench >= 0 ? `+${priceVsBench}% above` : `${priceVsBench}% below`;
    benchNote = `
      <div class="alert-item info" style="margin-top:16px">
        <i class="fa fa-chart-bar"></i>
        <span>Your yield is <strong>${yieldStr}</strong> average (${bench.avgYield} kg/acre) and price is <strong>${priceStr}</strong> average (₹${bench.avgPrice}/kg) for ${crop}.</span>
      </div>`;
  }

  // Bar widths
  const maxVal = Math.max(grossRevenue, inputCost);
  const revPct = ((grossRevenue / maxVal) * 100).toFixed(1);
  const cstPct = ((inputCost    / maxVal) * 100).toFixed(1);

  // Profit color
  const profitColor = netProfit >= 0 ? 'var(--green-800)' : 'var(--red-500)';
  const profitSign  = netProfit >= 0 ? '' : '';

  document.getElementById('grossRevenue').textContent = `₹${formatNum(grossRevenue)}`;
  document.getElementById('totalCost').textContent    = `₹${formatNum(inputCost)}`;
  document.getElementById('netProfit').textContent    = `${profitSign}₹${formatNum(Math.abs(netProfit))}`;
  document.getElementById('netProfit').style.color    = profitColor;
  document.getElementById('roi').textContent          = roi === 'N/A' ? 'N/A' : `${roi}%`;
  document.getElementById('roi').style.color          = parseFloat(roi) >= 0 ? 'var(--green-800)' : 'var(--red-500)';

  // Animate bars after a tick
  const revBar = document.getElementById('revenueBar');
  const cstBar = document.getElementById('costBar');
  revBar.style.width = '0';
  cstBar.style.width = '0';
  document.getElementById('profitResult').classList.remove('hidden');

  // Append benchmark note
  let existingNote = document.getElementById('benchNote');
  if (existingNote) existingNote.remove();
  if (benchNote) {
    const el = document.createElement('div');
    el.id = 'benchNote';
    el.innerHTML = benchNote;
    document.getElementById('profitResult').appendChild(el);
  }

  setTimeout(() => {
    revBar.style.width = revPct + '%';
    cstBar.style.width = cstPct + '%';
  }, 80);
}

function formatNum(n) {
  return Math.round(n).toLocaleString('en-IN');
}


/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */

function showResult(panelId, html) {
  const panel = document.getElementById(panelId);
  panel.innerHTML = html;
  panel.classList.remove('hidden');
}

/**
 * Lightweight toast notification (no external lib needed)
 */
function showToast(msg, type = 'info') {
  const colors = {
    warning: { bg: 'var(--amber-100)', border: 'var(--amber-500)', color: '#7d5a00' },
    info:    { bg: 'var(--blue-100)',  border: 'var(--blue-500)',  color: '#0d47a1' },
    success: { bg: 'var(--green-100)', border: 'var(--green-500)', color: 'var(--green-800)' },
  };
  const c = colors[type] || colors.info;

  let toast = document.getElementById('_toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = '_toast';
    toast.style.cssText = `
      position:fixed; bottom:28px; left:50%; transform:translateX(-50%) translateY(80px);
      padding:13px 22px; border-radius:10px; font-size:0.9rem; font-weight:500;
      box-shadow:0 8px 32px rgba(0,0,0,0.15); z-index:9999;
      transition:transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.3s;
      opacity:0; max-width:90vw; text-align:center; border-left:4px solid;
      font-family:var(--font-body);
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = msg;
  toast.style.background   = c.bg;
  toast.style.borderColor  = c.border;
  toast.style.color        = c.color;
  toast.style.opacity      = '1';
  toast.style.transform    = 'translateX(-50%) translateY(0)';

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(80px)';
  }, 3400);
}