'use strict';

// CONFIG UTAMA: ubah nilai di bawah untuk menetapkan tingkah laku halaman.
// Background: masa pertukaran gambar (ms), brightness/saturation, dan shuffle.
// Effects: hidup/matikan parallax dan ripple. Music memerlukan elemen audio.
const CONFIG = {
    Background: { interval: 7000, transition: 600, shuffle: true, brightness: 0.52, saturation: 0.8, parallaxStrength: 15 },
    Music: { volume: 1.0, autoplay: false, loop: true },
    Effects: { rippleEnabled: true, parallaxEnabled: true }
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

async function initializeBackground() {
    const config = CONFIG.Background;
    const layers = [...document.querySelectorAll('.scene')];
    const photos = typeof PHOTO_LIST !== 'undefined' && Array.isArray(PHOTO_LIST) ? [...PHOTO_LIST] : [];
    if (!layers.length || !photos.length) return;

    if (config.shuffle) {
        for (let i = photos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [photos[i], photos[j]] = [photos[j], photos[i]];
        }
    }

    const load = src => new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(src);
        img.onerror = () => { console.warn('Missing photo:', src); resolve(null); };
        img.src = src;
    });

    layers.forEach(layer => {
        layer.style.transition = `opacity ${config.transition}ms linear`;
        layer.style.filter = `brightness(${config.brightness}) saturate(${config.saturation})`;
    });

    const images = (await Promise.all(photos.map(load))).filter(Boolean);
    if (!images.length) return;

    const setImage = (layer, src) => { layer.style.backgroundImage = `url("${src}")`; };
    let index = 0;
    let active = 0;
    setImage(layers[0], images[0]);
    layers[0].classList.add('active');
    if (images.length < 2 || reducedMotion.matches) return;

    setInterval(() => {
        if (document.hidden) return;
        index = (index + 1) % images.length;
        const next = 1 - active;
        setImage(layers[next], images[index]);
        layers[next].classList.add('active');
        layers[active].classList.remove('active');
        active = next;
    }, Math.max(config.interval, config.transition + 20));
}

function initializeMusic() {
    const music = document.querySelector('#bgMusic');
    const hud = document.querySelector('.audio-status');
    const status = document.querySelector('#musicStatus');
    if (!music || !hud || !status) return;

    const config = CONFIG.Music;
    const update = (message, online = false, error = false) => {
        status.textContent = message;
        hud.classList.toggle('online', online);
        hud.classList.toggle('error', error);
    };

    music.volume = Math.max(0, Math.min(1, config.volume));
    music.loop = config.loop;
    music.autoplay = config.autoplay;
    music.addEventListener('playing', () => update('NOW PLAYING', true));
    music.addEventListener('pause', () => update('AUDIO // OFFLINE'));
    music.addEventListener('error', () => update('AUDIO // FILE ERROR', false, true));

    if (config.autoplay) {
        music.play().catch(error => update(error.name === 'NotAllowedError' ? 'AUDIO // AUTOPLAY BLOCKED' : 'AUDIO // FILE ERROR', false, true));
    }
}

function initializeEffects() {
    const { rippleEnabled, parallaxEnabled } = CONFIG.Effects;
    if (parallaxEnabled) document.addEventListener('pointermove', event => {
        if (reducedMotion.matches) return;
        const strength = CONFIG.Background.parallaxStrength;
        document.documentElement.style.setProperty('--mouse-x', `${(event.clientX / innerWidth - .5) * strength}px`);
        document.documentElement.style.setProperty('--mouse-y', `${(event.clientY / innerHeight - .5) * strength}px`);
    });

    if (rippleEnabled) document.addEventListener('pointerdown', event => {
        if (reducedMotion.matches) return;
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.cssText = `position:fixed;left:${event.clientX}px;top:${event.clientY}px;width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.35);transform:translate(-50%,-50%);pointer-events:none;z-index:10;`;
        document.body.append(ripple);
        ripple.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(18)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).finished.finally(() => ripple.remove());
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initializeMusic();
    initializeEffects();
    initializeBackground().catch(error => console.error('Background:', error));
});
