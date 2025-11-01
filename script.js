const sounds = [
    { key: 'A', note: 'C', src: './sounds/C4.mp3' },
    { key: 'S', note: 'D', src: './sounds/D4.mp3' },
    { key: 'D', note: 'E', src: './sounds/E4.mp3' },
    { key: 'F', note: 'F', src: './sounds/F4.mp3' },
    { key: 'G', note: 'G', src: './sounds/G4.mp3' },
    { key: 'H', note: 'A', src: './sounds/A4.mp3' },
    { key: 'J', note: 'B', src: './sounds/B4.mp3' },
];

const app = document.createElement('div');
app.className = 'app text-center';

const title = document.createElement('h1');
title.textContent = '🎹 Virtual Music Kit';
title.style.marginBottom = '20px';
app.appendChild(title);

const keysContainer = document.createElement('div');
keysContainer.className = 'keys-container';
app.appendChild(keysContainer);

sounds.forEach(sound => {
    const wrapper = document.createElement('div');
    wrapper.className = 'd-flex flex-column align-items-center position-relative';

    const keyBtn = document.createElement('button');
    keyBtn.className = 'key';
    keyBtn.dataset.key = sound.key;
    keyBtn.textContent = `${sound.note} (${sound.key})`;

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-warning btn-sm edit';
    editBtn.textContent = 'Edit';

    wrapper.appendChild(keyBtn);
    wrapper.appendChild(editBtn);
    keysContainer.appendChild(wrapper);
});

const controlWrapper = document.createElement('div');
controlWrapper.className = 'd-flex justify-content-center align-items-center flex-wrap gap-3 mt-4';

const seqInput = document.createElement('input');
seqInput.className = 'form-control';
seqInput.id = 'seqInput';
seqInput.placeholder = 'Enter key sequence...';
seqInput.maxLength = sounds.length * 2;
seqInput.style.maxWidth = '250px';

const playBtn = document.createElement('button');
playBtn.className = 'btn';
playBtn.id = 'playBtn';
playBtn.textContent = 'Play';

controlWrapper.append(seqInput, playBtn);
app.appendChild(controlWrapper);
document.body.appendChild(app);

let isPlaying = false;

function playSound(key, force = false) {
    if (isPlaying && !force) return;
    const sound = sounds.find(s => s.key === key);
    if (!sound) return;
    const audio = new Audio(sound.src);
    audio.currentTime = 0;
    audio.play();
    const btn = document.querySelector(`.key[data-key="${key}"]`);
    if (btn) {
        btn.classList.add('active');
        setTimeout(() => btn.classList.remove('active'), 200);
    }
}

function disableControls(disabled) {
    playBtn.disabled = disabled;
    seqInput.disabled = disabled;
    isPlaying = disabled;
}

keysContainer.addEventListener('click', e => {
    const wrapper = e.target.closest('.d-flex.flex-column');
    if (!wrapper) return;

    const keyBtn = wrapper.querySelector('.key');

    if (e.target.classList.contains('key')) {
        playSound(keyBtn.dataset.key);
    }

if (e.target.classList.contains('edit')) {
    if (wrapper.querySelector('.edit-input')) return;

    const input = document.createElement('input');
    input.className = 'form-control edit-input';
    input.maxLength = 1;
    input.style.width = '50px';
    input.value = keyBtn.dataset.key;
    input.style.marginTop = '5px';
    wrapper.appendChild(input);
    input.focus();

    let removed = false;
    const removeInput = () => {
        if (!removed && input.parentNode) {
            input.remove();
            removed = true;
        }
    };

    input.addEventListener('keydown', ev => {
        if (ev.key === 'Enter') {
            const newKey = input.value.toUpperCase();
            if (!/^[A-Z]$/.test(newKey)) { alert('Invalid key!'); return; }
            if (sounds.some(s => s.key === newKey)) { alert('This key is already in use!'); return; }
            const sound = sounds.find(s => s.key === keyBtn.dataset.key);
            sound.key = newKey;
            keyBtn.dataset.key = newKey;
            keyBtn.textContent = `${sound.note} (${newKey})`;
            removeInput();
        } else if (ev.key === 'Escape') {
            removeInput();
        }
    });

    input.addEventListener('blur', removeInput);
}

});

let keyLocked = false;
document.addEventListener('keydown', e => {
    if (keyLocked) return;
    keyLocked = true;
    playSound(e.key.toUpperCase());
});
document.addEventListener('keyup', () => { keyLocked = false; });

seqInput.addEventListener('input', () => {
    const validKeys = sounds.map(s => s.key);
    seqInput.value = seqInput.value
        .toUpperCase()
        .split('')
        .filter(k => validKeys.includes(k))
        .join('');
});

playBtn.addEventListener('click', async () => {
    const seq = seqInput.value.toUpperCase();
    if (!seq) return;
    disableControls(true);
    for (const k of seq) {
        playSound(k, true);
        await new Promise(r => setTimeout(r, 400));
    }
    disableControls(false);
});
