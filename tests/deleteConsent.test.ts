import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server.browser';
import DeleteAllModal from '../src/features/settings/DeleteAllModal';
import { translate } from '../src/localization';

type Lang = 'tr' | 'en';

function renderModal(lang: Lang) {
  let confirmed = 0;
  let closed = 0;
  const html = renderToStaticMarkup(createElement(DeleteAllModal, {
    t: (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    onConfirm: () => { confirmed += 1; },
    onClose: () => { closed += 1; },
  }));
  return { html, confirmed, closed };
}

test('delete warning states that progress is reset and consent is given by the user', () => {
  const trText = `${translate('tr', 'settings.deleteAllConfirm')} ${translate('tr', 'settings.deleteAllWarning')}`;
  assert.match(trText, /ilerlemeniz sıfırlanacaktır/i);
  assert.match(trText, /Kendi rızanız doğrultusunda/i);
  assert.match(translate('tr', 'settings.deleteAllConsent'), /Kendi rızamla/);
  assert.match(translate('tr', 'settings.deleteAllBackupHint'), /JSON yedeği indir/);

  const enText = `${translate('en', 'settings.deleteAllConfirm')} ${translate('en', 'settings.deleteAllWarning')}`;
  assert.match(enText, /progress will be reset/i);
  assert.match(enText, /of your own free will/i);
  assert.match(translate('en', 'settings.deleteAllConsent'), /I consent/);
  assert.match(translate('en', 'settings.deleteAllBackupHint'), /export a backup/i);
});

test('delete action stays disabled until explicit consent is checked', () => {
  const { html, confirmed, closed } = renderModal('tr');

  assert.match(html, /role="alert"/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /Kendi rızamla/);
  assert.match(html, /<button[^>]*class="btn danger"[^>]*disabled[^>]*>Sil<\/button>/);
  assert.equal(confirmed, 0, 'rendering the warning must not delete anything');
  assert.equal(closed, 0, 'rendering the warning must not dismiss it');
});
