(function() {
  'use strict';

  const KEY = 'word-chain-loop:word-training:v1';
  const MAX_WORDS = 5000;
  const MAX_BYTES = 1024 * 1024;
  const REVIEW_DAYS = [1, 2, 4, 8, 16, 30];
  function day(offset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(value => String(value).padStart(2, '0')).join('-');
  }

  function cleanWord(input) {
    const word = String(input || '').trim().toLowerCase().replaceAll('’', "'");
    return word.length <= 45 && /^[a-z]+(?:['-][a-z]+)*$/.test(word) ? word : '';
  }

  function cleanMeaning(input) {
    return String(input || '').trim().slice(0, 300);
  }

  function emptyState() {
    return {
      version: 1,
      imported: Object.create(null),
      saved: Object.create(null),
      reviews: Object.create(null),
      activity: Object.create(null),
      checkIn: { date: '', count: 0, streak: 0 }
    };
  }

  function readState() {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    const state = emptyState();
    if (!raw) return state;
    if (raw.version !== 1) throw new Error('storage');
    Object.assign(state.imported, raw.imported);
    Object.assign(state.saved, raw.saved);
    Object.assign(state.reviews, raw.reviews);
    Object.assign(state.activity, raw.activity);
    if (raw.checkIn) {
      state.checkIn = raw.checkIn;
      if (raw.checkIn.date && !Object.hasOwn(state.activity, raw.checkIn.date)) {
        state.activity[raw.checkIn.date] = raw.checkIn.count;
      }
    }
    return state;
  }

  function csvRows(text) {
    const rows = [];
    let row = [], value = '', quoted = false, closed = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (quoted) {
        if (char !== '"') value += char;
        else if (text[i + 1] === '"') { value += '"'; i++; }
        else { quoted = false; closed = true; }
        continue;
      }
      if (char === ',' || char === '\n') {
        row.push(value);
        value = '';
        closed = false;
        if (char === '\n') { rows.push(row); row = []; }
      } else if (char === '"' && !value && !closed) {
        quoted = true;
      } else {
        if (closed || char === '"') throw new Error('invalidCsv');
        value += char;
      }
    }
    if (quoted) throw new Error('invalidCsv');
    row.push(value);
    rows.push(row);
    return rows;
  }

  function parseWords(text, extension) {
    text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const rows = extension === 'csv' ? csvRows(text) : text.split('\n').map(line => {
      const tab = line.indexOf('\t');
      return tab < 0 ? [line] : [line.slice(0, tab), line.slice(tab + 1)];
    });
    const entries = new Map();
    let skipped = 0;
    let first = true;
    for (const row of rows) {
      if (row.every(value => !value.trim())) continue;
      const header = first && /^(word|单词)$/i.test(row[0].trim()) &&
        /^(meaning|definition|translation|意思|释义|翻译)$/i.test((row[1] || '').trim());
      first = false;
      if (header) continue;
      const word = cleanWord(row[0]);
      if (!word || row.length > 2) { skipped++; continue; }
      const meaning = cleanMeaning(row[1]);
      if (entries.has(word)) skipped++;
      if (meaning || !entries.has(word)) entries.set(word, meaning);
    }
    if (!entries.size) throw new Error('noRows');
    if (entries.size > MAX_WORDS) throw new Error('capacity');
    return { entries, skipped };
  }

  const COPY = {
    zh: {
      favorite: '收藏单词 {word}', unstar: '取消收藏 {word}', savedWord: '已收藏 {word}', removedWord: '已取消收藏 {word}',
      noRows: '文件里没有可导入的词。请检查格式。', invalidFile: '请选择不超过 1 MB 的 UTF-8 TXT、TSV 或 CSV 文件。',
      invalidCsv: 'CSV 引号格式有误。请检查引号是否闭合，或另存为 UTF-8 TSV。',
      capacity: '词表已达到 {count} 词的上限，本次操作未保存。',
      storage: '当前浏览器无法保存词表或进度，请检查本地存储设置或空间。'
    },
    en: {
      favorite: 'Save the word {word}', unstar: 'Remove {word} from favorites', savedWord: 'Saved {word}', removedWord: 'Removed {word} from favorites',
      noRows: 'No valid words were found. Check the file format.', invalidFile: 'Choose a UTF-8 TXT, TSV, or CSV file up to 1 MB.',
      invalidCsv: 'The CSV has mismatched quotes. Check the file or save it as UTF-8 TSV.',
      capacity: 'The word list is limited to {count} words. This change was not saved.',
      storage: 'Your browser could not save these changes. Check local storage permissions and available space.'
    }
  };

  if (window.WordLoopI18n) WordLoopI18n.extend("saved", COPY);

  function message(key, values = {}) {
    const language = window.WordLoopI18n ? WordLoopI18n.language() : 'zh';
    return COPY[language][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }

  class WordTrainingStore {
    constructor() {
      this.pendingFavorites = new Set();
      this.state = emptyState();
      this.reload();
      document.addEventListener('click', event => {
        const favorite = event.target.closest('[data-favorite-word]');
        if (favorite) this.toggleFavorite(favorite);
      });
      const observer = new MutationObserver(() => this.renderFavorites());
      ['chainWords', 'solvePanel', 'hintWords'].forEach(id => {
        const target = document.getElementById(id);
        if (target) observer.observe(target, { childList: true });
      });
      window.addEventListener('storage', event => {
        if (event.key === null || event.key === KEY) this.reload();
      });
      window.addEventListener('pageshow', () => this.reload());
    }

    reload() {
      try { this.state = readState(); }
      catch (error) { return; }
      this.notify();
    }

    async change(mutate) {
      const commit = () => {
        const next = readState();
        const result = mutate(next);
        localStorage.setItem(KEY, JSON.stringify(next));
        this.state = next;
        return result;
      };
      const result = navigator.locks ? await navigator.locks.request(KEY, commit) : commit();
      this.notify();
      return result;
    }

    notify() {
      this.renderFavorites();
      window.dispatchEvent(new Event('word-training-change'));
    }

    announce(key, values) {
      const status = document.getElementById('trainingAnnouncement');
      if (status) status.textContent = message(key, values);
    }

    errorMessage(error) {
      return message(Object.hasOwn(COPY.en, error.message) ? error.message : 'storage', { count: MAX_WORDS });
    }

    isSaved(word) {
      return Object.hasOwn(this.state.saved, word);
    }

    async importFile(file) {
      const extension = file.name.toLowerCase().split('.').pop();
      if (!['txt', 'tsv', 'csv'].includes(extension) || file.size > MAX_BYTES) throw new Error('invalidFile');
      let text;
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()); }
      catch (error) { throw new Error('invalidFile'); }
      const parsed = parseWords(text, extension);
      return this.change(state => {
        let added = 0, updated = 0, skipped = parsed.skipped;
        for (const [word, gloss] of parsed.entries) {
          const entry = state.imported[word];
          if (!entry) { state.imported[word] = { gloss }; added++; }
          else if (gloss && gloss !== entry.gloss) { entry.gloss = gloss; updated++; }
          else skipped++;
        }
        if (Object.keys(state.imported).length > MAX_WORDS) throw new Error('capacity');
        return { added, updated, skipped };
      });
    }

    async toggleFavorite(button) {
      const word = cleanWord(button.dataset.favoriteWord);
      if (!word || this.pendingFavorites.has(word)) return;
      this.pendingFavorites.add(word);
      try {
        const cached = window.wordDefinitionService?.cached(word);
        const saved = await this.change(state => {
          if (Object.hasOwn(state.saved, word)) {
            delete state.saved[word];
            return false;
          }
          if (Object.keys(state.saved).length >= MAX_WORDS) throw new Error('capacity');
          state.saved[word] = { zh: cleanMeaning(cached?.chinese), en: cleanMeaning(cached?.english) };
          return true;
        });
        this.announce(saved ? 'savedWord' : 'removedWord', { word });
      } catch (error) {
        const status = document.getElementById('trainingAnnouncement');
        if (status) status.textContent = this.errorMessage(error);
      } finally {
        this.pendingFavorites.delete(word);
      }
    }

    async rememberDefinition(data) {
      const word = cleanWord(data.word);
      const zh = cleanMeaning(data.chinese);
      const en = cleanMeaning(data.english);
      const targets = [this.state.saved[word], this.state.imported[word]];
      if (!word || !targets.some(item => item && ((zh && item.zh !== zh) || (en && item.en !== en) ||
          (data.example && item.example !== cleanMeaning(data.example))))) return;
      try {
        await this.change(state => {
          for (const item of [state.saved[word], state.imported[word]]) {
            if (!item) continue;
            if (zh) item.zh = zh;
            if (en) item.en = en;
            if (data.example) item.example = cleanMeaning(data.example);
          }
        });
      } catch (error) { /* the active lookup remains available in memory */ }
    }

    async recordReview(word, known, practice, quality = known ? 'known' : 'forgot') {
      return this.change(state => {
        const today = day();
        const prior = state.reviews[word];
        const former = prior?.stage || 0;
        if (practice && prior && known) {
          state.reviews[word] = { ...prior, reviewed: today };
        } else {
          state.reviews[word] = {
            stage: known ? Math.min(former + 1, REVIEW_DAYS.length - 1) : 0,
            due: known ? day(REVIEW_DAYS[former]) : quality === 'fuzzy' ? day(1) : today,
            reviewed: today
          };
        }
        if (state.checkIn.date !== today) {
          state.checkIn = {
            date: today, count: 0,
            streak: state.checkIn.date === day(-1) ? state.checkIn.streak + 1 : 1
          };
        }
        if (prior?.reviewed !== today) state.checkIn.count++;
        state.activity[today] = state.checkIn.count;
        const cutoff = day(-30);
        Object.keys(state.activity).forEach(date => {
          if (date < cutoff) delete state.activity[date];
        });
      });
    }

    paintFavorite(button) {
      const word = button.dataset.favoriteWord;
      const saved = this.isSaved(word);
      button.setAttribute('aria-label', message('favorite', { word }));
      button.setAttribute('aria-pressed', String(saved));
      button.title = message(saved ? 'unstar' : 'favorite', { word });
      button.textContent = saved ? '★' : '☆';
    }

    renderFavorites() {
      document.querySelectorAll('[data-favorite-word]').forEach(button => this.paintFavorite(button));
    }

    refreshLanguage() {
      this.renderFavorites();
    }
  }

  window.wordTrainingController = new WordTrainingStore();
  window.wordTrainingDates = day;
  window.normalizeTrainingWord = cleanWord;
})();
