'use strict';
const CONFIG = {
    Background: { interval: 400, transition: 100, shuffle: true, brightness: 0.65, saturation: 0.85, parallaxStrength: 15 },
    Music: { volume: 1.0, autoplay: true, loop: true },
    Effects: { rippleEnabled: true, parallaxEnabled: true, glitchEnabled: true, scanlinesEnabled: true, cornerFrameEnabled: true, liquidWaveEnabled: true }
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

async function initializeBackground() {
    const config = CONFIG.Background;
    const layers = [...document.querySelectorAll('.scene')];
    const photos = typeof PHOTO_LIST !== 'undefined' && Array.isArray(PHOTO_LIST) ? [...PHOTO_LIST] : [];
    if (config.shuffle) {
        for (let i = photos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [photos[i], photos[j]] = [photos[j], photos[i]];
        }
    }
    const load = src => new Promise(resolve => {
        const img = new Image();
        img.onload = async () => { try { await img.decode(); } catch (_) {} resolve(src); };
        img.onerror = () => { console.warn('Missing photo:', src); resolve(null); };
        img.src = src;
    });
    layers.forEach(layer => {
        layer.style.transition = `opacity ${config.transition}ms linear`;
        layer.style.filter = `brightness(${config.brightness}) saturate(${config.saturation})`;
    });
    const images = (await Promise.all(photos.map(load))).filter(Boolean);
    if (!images.length) { console.warn('No background photos loaded'); return; }
    const setImage = (layer, src) => { layer.style.backgroundImage = `url(${JSON.stringify(src)})`; };
    let index = 0, active = 0;
    setImage(layers[0], images[0]);
    layers[0].classList.add('active');
    if (images.length < 2) return;
    setInterval(() => {
        if (document.hidden || reducedMotion.matches) return;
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
    const config = CONFIG.Music;
    function update(message, online = false, error = false) {
        status.textContent = message;
        hud.classList.toggle('online', online);
        hud.classList.toggle('error', error);
    }
    music.volume = Math.max(0, Math.min(1, config.volume));
    music.loop = config.loop;
    music.autoplay = config.autoplay;
    music.muted = false;
    music.addEventListener('playing', () => update('NOW PLAYING // DAYGLOW', true));
    music.addEventListener('pause', () => update('AUDIO // OFFLINE'));
    music.addEventListener('waiting', () => update('AUDIO // BUFFERING'));
    music.addEventListener('error', () => update('AUDIO // FILE ERROR', false, true));
    if (config.autoplay) {
        music.play().then(() => update('NOW PLAYING // DAYGLOW', true)).catch(error => {
            update(error.name === 'NotAllowedError' ? 'AUDIO // AUTOPLAY BLOCKED' : 'AUDIO // FILE ERROR', false, true);
            console.warn('Audio:', error.message);
        });
    } else { music.pause(); update('AUDIO // DISABLED'); }
}

function initializeEffects() {
    const e = CONFIG.Effects;
    document.body.classList.toggle('scanlines', e.scanlinesEnabled);
    document.body.classList.toggle('glitch', e.glitchEnabled);
    document.body.classList.toggle('liquid', e.liquidWaveEnabled);
    document.body.classList.toggle('no-corners', !e.cornerFrameEnabled);
    if (e.parallaxEnabled) document.addEventListener('pointermove', event => {
        if (reducedMotion.matches) return;
        const strength = CONFIG.Background.parallaxStrength;
        document.documentElement.style.setProperty('--mouse-x', `${(event.clientX / innerWidth - .5) * strength}px`);
        document.documentElement.style.setProperty('--mouse-y', `${(event.clientY / innerHeight - .5) * strength}px`);
    });
    if (e.rippleEnabled) document.addEventListener('pointerdown', event => {
        if (reducedMotion.matches) return;
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.left = `${event.clientX}px`;
        ripple.style.top = `${event.clientY}px`;
        document.body.append(ripple);
        setTimeout(() => ripple.remove(), 800);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const portrait = document.querySelector('#portrait');
    function fallback() {
        if (!portrait.dataset.fallback) { portrait.dataset.fallback = '1'; portrait.src = 'image.jpg'; }
    }
    portrait.addEventListener('error', fallback);
    if (portrait.complete && !portrait.naturalWidth) fallback();
    initializeMusic();
    initializeEffects();
    initializeBackground().catch(console.error);
});
