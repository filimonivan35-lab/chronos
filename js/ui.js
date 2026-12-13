// ============================================================
// CHRONOS — UI (безопасная вставка DOM + video scrub)
// ============================================================
'use strict';

gsap.registerPlugin(ScrollTrigger);

const video = document.getElementById('scrub-video');
const partLabels = document.querySelector('.part-labels');
const partLabelItems = document.querySelectorAll('.part-label');
let scrubInitialized = false;

function initVideoScrub() {
    if (scrubInitialized) return;
    if (!video || !video.duration || isNaN(video.duration)) return false;

    video.pause();
    video.currentTime = 0;

    ScrollTrigger.create({
        trigger: '#components',
        start: 'top center',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
            const t = self.progress * video.duration;
            if (!isNaN(t) && isFinite(t)) video.currentTime = t;
            if (self.progress > 0.4) {
                partLabels.classList.add('visible');
                partLabelItems.forEach((l, i) => setTimeout(() => l.classList.add('visible'), i * 80));
            } else {
                partLabels.classList.remove('visible');
                partLabelItems.forEach(l => l.classList.remove('visible'));
            }
        }
    });
    scrubInitialized = true;
}

if (video) {
    video.addEventListener('loadedmetadata', initVideoScrub);
    video.addEventListener('canplay', initVideoScrub);
    video.addEventListener('error', () => console.error('❌ Ошибка видео'));
    setTimeout(initVideoScrub, 1500);
    setTimeout(initVideoScrub, 3000);
}

// === ДАННЫЕ КОМПОНЕНТОВ ===
const componentData = {
    crystal: { number: '01', title: 'Sapphire Crystal Dome', desc: 'Synthesized at 2,000°C from ultra-pure alumina crystal — second only to diamond in mineral hardness. The profile eliminates optical distortion while dual anti-reflective coating guarantees legibility in any sunlight.', specs: [['Hardness','9 Mohs'],['Thickness','2.2 mm'],['Clarity','99.4% Transmittance']], features: ['Impervious to scratches from granite, quartz, and metal edges','Dual-side vacuum AR coating eliminates 96% surface glare','Hand-chamfered perimeter seam flush with titanium bezel'] },
    bezel: { number: '02', title: 'Tachymeter Bezel', desc: 'Precision-milled black ceramic bezel with laser-etched tachymeter scale. Each numeral is filled with luminescent compound for low-light readability.', specs: [['Material','Black Ceramic'],['Scale','Tachymeter'],['Rotation','Fixed']], features: ['Scratch-resistant ceramic construction','Laser-etched markings filled with SuperLuminova','Integrated seamlessly with case architecture'] },
    dial: { number: '03', title: 'Skeleton Dial', desc: 'Open-worked dial revealing the movement beneath. Applied gold baton indices and three black subdials create a striking contrast against the white background.', specs: [['Indices','Applied Gold Baton'],['Subdials','3 (3-6-9 layout)'],['Lume','SuperLuminova C3']], features: ['Hollow skeleton hour hand with PVD gold finish','Leaf-tip minute hand in polished titanium','Straight-tipped central seconds in red SuperLuminova'] },
    caliber: { number: '04', title: 'Automatic Caliber', desc: 'A proprietary skeletonized automatic movement engineered over four years. Open-worked arbor bridges reveal the oscillating escapement and gear train in perpetual kinetic display.', specs: [['Frequency','28,800 vph (4Hz)'],['Power Reserve','72 Hours'],['Jewels','26 Rubies']], features: ['Bi-directional winding rotor in solid platinum','Silicon antimagnetic balance spring','72-hour sustained power reserve via dual spring barrels'] },
    case: { number: '05', title: 'Titanium Case', desc: 'Precision-milled from a solid aerospace billet of Grade-5 titanium. Raised protective bezel walls cradle the crystal and skeleton caliber.', specs: [['Alloy','Grade-5 Ti-6Al-4V'],['Yield Strength','880 MPa'],['Weight','61.3 g']], features: ['100-meter water resistance with triple gaskets','Absolute corrosion immunity','DLC carbon undercoating with hand-satin brushed exterior'] },
    caseback: { number: '06', title: 'Exhibition Caseback', desc: 'Screwed sapphire exhibition caseback reveals the decorated movement. Côtes de Genève finishing and perlage visible through the crystal.', specs: [['Material','Sapphire Crystal'],['Attachment','Screw-down'],['View','Full Skeleton']], features: ['AR-coated sapphire for distortion-free viewing','Triple gasket water seal','Engraved serial number and CHRONOS emblem'] }
};

// === БЕЗОПАСНАЯ вставка (без innerHTML с данными) ===
function updateComponentInfo(part) {
    const data = componentData[part];
    if (!data) return;

    document.querySelector('.component-number').textContent = data.number;
    document.querySelector('.component-title').textContent = data.title;
    document.querySelector('.component-desc').textContent = data.desc;

    const specsEl = document.querySelector('.component-specs');
    specsEl.textContent = '';
    data.specs.forEach(([label, value]) => {
        const div = document.createElement('div');
        div.className = 'comp-spec';
        const l = document.createElement('span');
        l.className = 'comp-spec-label';
        l.textContent = label;
        const v = document.createElement('span');
        v.className = 'comp-spec-value';
        v.textContent = value;
        div.append(l, v);
        specsEl.appendChild(div);
    });

    const featEl = document.querySelector('.component-features');
    featEl.textContent = '';
    data.features.forEach(f => {
        const li = document.createElement('li');
        li.textContent = f;
        featEl.appendChild(li);
    });
}

// === КОМПОНЕНТЫ ===
document.querySelectorAll('.component-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.component-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        updateComponentInfo(item.dataset.part);
    });
});
document.querySelectorAll('.part-label').forEach(label => {
    label.addEventListener('click', () => {
        const part = label.dataset.part;
        document.querySelectorAll('.component-item').forEach(i => i.classList.toggle('active', i.dataset.part === part));
        updateComponentInfo(part);
    });
});

// === ТАБЫ SPECS ===
document.querySelectorAll('.spec-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.spec-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.querySelectorAll('.spec-panel').forEach(p => p.classList.remove('active'));
        const panel = document.getElementById('spec-' + tab.dataset.tab);
        if (panel) panel.classList.add('active');
    });
});

// === НАВИГАЦИЯ (без onclick в HTML) ===
document.querySelectorAll('.nav-pill').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});
document.querySelectorAll('[data-scroll-to]').forEach(btn => {
    btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.scrollTo);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// === АКТИВНАЯ ССЫЛКА ПРИ СКРОЛЛЕ (оптимизировано через rAF) ===
const sections = document.querySelectorAll('.section');
let ticking = false;
window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        let current = 'hero';
        sections.forEach(s => { if (pageYOffset >= s.offsetTop - 300) current = s.id; });
        document.querySelectorAll('.nav-pill').forEach(l =>
            l.classList.toggle('active', l.getAttribute('href') === '#' + current));
        ticking = false;
    });
});

// === BACK TO TOP ===
document.querySelector('.back-to-top').addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' }));