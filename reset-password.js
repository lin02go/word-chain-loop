'use strict';

(function() {
  var TEXT = {
    zh: {
      title: '设置新密码', kicker: '账户恢复', intro: '新密码只会发送到账户接口，不会保存在这个页面中。链接使用一次后立即失效。',
      password: '新密码', hint: '至少 10 个字符。', confirm: '再输入一次', show: '显示密码', submit: '确认重置',
      success: '密码已更新', successCopy: '旧登录会话已经注销。请使用新密码重新登录。', back: '返回游戏', footer: '词环 · 账户恢复',
      invalid: '重置链接无效或已经过期，请申请新的链接。', length: '新密码需要 10–128 个字符。', mismatch: '两次输入的密码不一致。',
      expired: '重置链接无效、已过期或已经使用过。', failed: '暂时无法重置密码，请稍后再试。'
    },
    en: {
      title: 'Set a new password', kicker: 'Account recovery', intro: 'Your new password is sent to the account API and is not stored on this page. The link expires after one use.',
      password: 'New password', hint: 'Use at least 10 characters.', confirm: 'Enter it again', show: 'Show password', submit: 'Reset password',
      success: 'Password updated', successCopy: 'Previous sessions have been signed out. Log in with your new password.', back: 'Back to game', footer: 'Word Loop · Account recovery',
      invalid: 'The reset link is invalid or expired. Request a new link.', length: 'Use 10–128 characters for your new password.', mismatch: 'The passwords do not match.',
      expired: 'The reset link is invalid, expired, or already used.', failed: 'Your password could not be reset. Try again later.'
    }
  };
  if (window.WordLoopI18n) WordLoopI18n.extend('reset', TEXT);
  var selectedLanguage = 'zh';
  try { selectedLanguage = WordLoopI18n.normalize(localStorage.getItem('word-chain-loop:language:v1')); } catch (error) { /* use the default */ }
  document.documentElement.lang = window.WordLoopI18n ? WordLoopI18n.htmlLanguage(selectedLanguage) : 'zh-CN';
  function copy(key) { return (TEXT[selectedLanguage] || TEXT.zh)[key]; }
  document.querySelectorAll('[data-reset-text]').forEach(function(node) {
    node.textContent = copy(node.getAttribute('data-reset-text'));
  });
  if (window.WordLoopI18n) document.querySelector('[data-local-brand]').textContent = WordLoopI18n.brand();
  document.title = copy('title') + ' · ' + (window.WordLoopI18n ? WordLoopI18n.brand() : 'Word Loop');
  var form = document.getElementById('resetPasswordForm');
  var password = document.getElementById('resetPassword');
  var confirmation = document.getElementById('resetPasswordConfirm');
  var submit = document.getElementById('resetPasswordSubmit');
  var status = document.getElementById('resetPasswordStatus');
  var success = document.getElementById('resetPasswordSuccess');
  var token = new URLSearchParams(window.location.search).get('token') || '';

  if (token) window.history.replaceState(null, '', window.location.pathname);
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    status.textContent = copy('invalid');
    submit.disabled = true;
  }

  document.getElementById('resetPasswordShow').addEventListener('change', function() {
    var type = this.checked ? 'text' : 'password';
    password.type = type;
    confirmation.type = type;
  });

  form.addEventListener('submit', function(event) {
    event.preventDefault();
    status.textContent = '';
    if (password.value.length < 10 || password.value.length > 128) {
      status.textContent = copy('length');
      password.focus();
      return;
    }
    if (password.value !== confirmation.value) {
      status.textContent = copy('mismatch');
      confirmation.focus();
      return;
    }

    submit.disabled = true;
    fetch('/api/auth/reset-password', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: token, password: password.value })
    }).then(function(response) {
      return response.json().catch(function() { return {}; }).then(function(body) {
        if (!response.ok) throw new Error(body.code || 'RESET_FAILED');
        return body;
      });
    }).then(function() {
      password.value = '';
      confirmation.value = '';
      token = '';
      form.hidden = true;
      success.hidden = false;
      success.querySelector('a').focus();
    }).catch(function(error) {
      status.textContent = error.message === 'INVALID_RESET_TOKEN' ?
        copy('expired') : copy('failed');
      submit.disabled = false;
    });
  });
})();
