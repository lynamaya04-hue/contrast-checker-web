(function () {
  'use strict';
  const math = globalThis.ContrastMath;
  const byId = id => document.getElementById(id);
  const fields = [
    { hex: byId('foregroundHex'), picker: byId('foregroundPicker'), error: byId('foregroundError') },
    { hex: byId('backgroundHex'), picker: byId('backgroundPicker'), error: byId('backgroundError') },
  ];
  const ratioValue = byId('ratioValue');
  const summaryBadge = byId('summaryBadge');
  const invalidNote = byId('invalid-note');
  const previewCard = byId('previewCard');
  const cssOutput = byId('cssOutput');
  const copyButton = byId('copyButton');
  const downloadButton = byId('downloadButton');
  const swapButton = byId('swapButton');
  const exportStatus = byId('exportStatus');
  const announcer = byId('announcer');
  let announcementTimer;

  function setStatus(element, passes) {
    element.classList.toggle('success', passes);
    element.classList.toggle('failure', !passes);
    element.textContent = passes ? '✓ Réussi' : '✕ Échec';
  }

  function announce(message) {
    clearTimeout(announcementTimer);
    // Avoid announcing intermediate picker movement with every event.
    announcementTimer = setTimeout(() => { announcer.textContent = message; }, 250);
  }

  function render() {
    const values = fields.map(field => math.normalizeHex(field.hex.value));
    fields.forEach((field, index) => {
      const valid = values[index] !== null;
      field.hex.setAttribute('aria-invalid', String(!valid));
      field.error.hidden = valid;
      if (valid) field.picker.value = values[index];
    });
    const validPair = values.every(value => value !== null);
    invalidNote.hidden = validPair;
    for (const button of [copyButton, downloadButton, swapButton]) button.disabled = !validPair;
    exportStatus.textContent = '';
    if (!validPair) {
      announce('Une couleur est invalide. Les résultats restent inchangés.');
      return;
    }

    const [foreground, background] = values;
    const ratio = math.contrastRatio(foreground, background);
    const result = math.assessContrast(ratio);
    const formattedRatio = math.formatRatio(ratio);
    ratioValue.textContent = formattedRatio;
    summaryBadge.className = 'summary-badge ' + (result.aaNormal ? 'success' : 'failure');
    summaryBadge.textContent = result.aaNormal ? '✓ AA texte normal' : '✕ AA texte normal';
    Object.entries(result).forEach(([key, passes]) => setStatus(byId(key), passes));
    byId('meterFill').style.width = `${(ratio - 1) / 20 * 100}%`;
    previewCard.style.setProperty('--preview-fg', foreground);
    previewCard.style.setProperty('--preview-bg', background);
    cssOutput.value = math.cssVariables(foreground, background);
    announce(`Rapport ${formattedRatio} sur 1. AA texte normal : ${result.aaNormal ? 'réussi' : 'échec'}. AA grand texte : ${result.aaLarge ? 'réussi' : 'échec'}. AAA texte normal : ${result.aaaNormal ? 'réussi' : 'échec'}. AAA grand texte : ${result.aaaLarge ? 'réussi' : 'échec'}.`);
  }

  function usePair(foreground, background) {
    fields[0].hex.value = foreground;
    fields[1].hex.value = background;
    render();
  }

  for (const field of fields) {
    field.hex.addEventListener('input', render);
    field.hex.addEventListener('blur', () => {
      const normalized = math.normalizeHex(field.hex.value);
      if (normalized !== null) field.hex.value = normalized;
    });
    field.picker.addEventListener('input', () => {
      field.hex.value = field.picker.value;
      render();
    });
  }

  swapButton.addEventListener('click', () => usePair(math.normalizeHex(fields[1].hex.value), math.normalizeHex(fields[0].hex.value)));
  document.querySelectorAll('.preset').forEach(button => {
    button.addEventListener('click', () => usePair(button.dataset.fg, button.dataset.bg));
  });
  copyButton.addEventListener('click', async () => {
    // Clipboard API can be unavailable on non-secure or local file origins.
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(cssOutput.value);
      exportStatus.textContent = 'CSS copié dans le presse-papiers.';
    } catch (error) {
      cssOutput.focus();
      cssOutput.select();
      exportStatus.textContent = 'Copie automatique indisponible. Le code est sélectionné : utilisez la commande Copier de votre appareil.';
    }
  });
  downloadButton.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([cssOutput.value], { type: 'text/css;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'palette.css';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    exportStatus.textContent = 'Téléchargement de palette.css lancé.';
  });

  render();
})();
