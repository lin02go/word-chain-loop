(function() {
  'use strict';

  const store = window.wordTrainingController;
  const day = window.wordTrainingDates;
  const cleanWord = window.normalizeTrainingWord;
  const LANGUAGE_KEY = 'word-chain-loop:language:v1';
  const STARTER = {
    adapt: '适应；调整', balance: '平衡', clarify: '澄清；说明', compare: '比较',
    discover: '发现', effort: '努力', evidence: '证据', focus: '集中注意力',
    habit: '习惯', improve: '改善；进步', notice: '注意到', observe: '观察',
    recall: '回想起', review: '复习；回顾', steady: '稳定的', wonder: '想知道；感到好奇'
  };
  const EXAMPLES = {
    adapt: ['It takes time to adapt to a new school.', '适应一所新学校需要时间。'],
    balance: ['Try to balance work and rest.', '试着平衡工作与休息。'],
    clarify: ['Could you clarify what you mean?', '你能说清楚你的意思吗？'],
    compare: ['Compare the two pictures carefully.', '仔细比较这两张图片。'],
    discover: ['We discovered a quiet path by the river.', '我们在河边发现了一条安静的小路。'],
    effort: ['Learning a language takes steady effort.', '学习语言需要持续的努力。'],
    evidence: ['We need more evidence before deciding.', '作出决定之前，我们需要更多证据。'],
    focus: ['Focus on one task at a time.', '一次专注于一项任务。'],
    habit: ['Reading before bed is a useful habit.', '睡前阅读是一个有益的习惯。'],
    improve: ['Daily practice can improve your spelling.', '每天练习可以改善拼写。'],
    notice: ['Did you notice the change in her voice?', '你注意到她声音的变化了吗？'],
    observe: ['Observe how the leaves change in autumn.', '观察树叶在秋天如何变化。'],
    recall: ['I cannot recall his name right now.', '我现在想不起他的名字。'],
    review: ['Let us review the words from yesterday.', '让我们复习昨天的单词。'],
    steady: ['Keep a steady pace on the way up.', '上山时保持稳定的步伐。'],
    wonder: ['I wonder why the sky looks pink.', '我想知道天空为什么看起来是粉色的。']
  };
  const TEXT = {
    zh: {
      title: '单词训练', skip: '跳到训练内容', returnGame: '← 返回词环', nav: '训练导航', language: '语言',
      dailyMode: '每日', casualMode: '休闲', campaignMode: '闯关',
      intro: '一小组单词，从理解到回想，再到拼写。',
      path: '学习安排', learn: '学新词', review: '复习', groupSize: '每组词数', fuzzy: '模糊',
      speak: '播放发音', speechError: '当前设备暂时无法播放发音。',
      againHint: '重新巩固', fuzzyHint: '还有印象', knownHint: '能立即想起',
      noNew: '这份词表的新词已学完，可切换到复习。', noDue: '今天的到期词已复习完。',
      retry: '再次回想', learnPhase: '理解与回想', spellingPhase: '拼写巩固',
      roundCount: '完成 {done} / {total} 词',
      retryNote: '生词会在本组再遇一次，仍不熟悉的词留待下次复习。',
      finishedDetail: '完成 {total} 词，稳定记住 {known} 词，另有 {remaining} 词需要巩固。',
      noMeaning: '先联网获取释义，或导入带释义的词表，再判断记忆情况。',
      setup: '开始训练', import: '导入文件', selectDeck: '选择词表', starter: '入门词表', imported: '导入词库', saved: '我的收藏',
      direction: '训练方向', mixed: '混合训练', forward: '英译汉', reverse: '汉译英',
      mixedCopy: '先回想，再拼写', forwardCopy: '看英文回想释义', reverseCopy: '看中文拼写英文',
      study: '开始复习', practice: '自由练习', dueNote: '最多练 {count} 词',
      reverseDueNote: '最多练 {count} 个有中文释义的词', practiceNote: '这个方向暂无待复习词，可继续练习。',
      noChinese: '汉译英需要中文释义。可导入带中文释义的词库。',
      mixedFallback: '这一轮会用英译汉。有中文释义的词可参加汉译英。',
      fileHelp: 'UTF-8 TXT、TSV 或 CSV，每行一个词。词与释义用 Tab 或 CSV 逗号分隔。单文件最多 1 MB。',
      progressTitle: '学习进度', today: '今日已复习', due: '本词表待复习', streak: '连续打卡天数',
      mastery: '本词表已记住', activity: '近 7 天复习', dayCount: '{date} 复习 {count} 词',
      library: '词表', search: '搜索单词或释义', total: '{count} 词', shown: '{count} / {total} 词', more: '显示更多',
      emptyImported: '导入带释义的词表即可开始练习。', emptySaved: '在词环点击单词旁的星标，收藏会出现在这里。',
      noSearch: '没有符合条件的单词。', remembered: '已记住', reviewAgain: '待巩固', newWord: '未练习',
      importResult: '新增 {added} 词，更新 {updated} 词，跳过 {skipped} 行。',
      session: '本轮训练', roundProgress: '本轮进度', position: '第 {index} / {total} 张',
      recall: '先回想意思，再翻卡核对。', spell: '输入英文拼写', check: '核对拼写', reveal: '显示释义', showWord: '显示答案',
      correct: '拼写正确 · {word}', incorrect: '正确拼写为 {word}', next: '下一张',
      missing: '这个词还没有本地释义。', lookup: '联网查释义', looking: '正在查释义…', lookupError: '暂时查不到中文释义，可联网重试。',
      again: '忘了', known: '记得', back: '返回词表', complete: '本轮完成', finished: '已练习 {total} 词，记得或拼对 {known} 词。',
      offlineReady: '离线资源已准备好。', offlineStatus: '当前离线，仍可复习带释义的词。', onlineStatus: '网络已恢复。',
      updateReady: '训练页面有新版本。', refreshApp: '刷新', refresh: '刷新'
    },
    en: {
      title: 'Word training', skip: 'Skip to training', returnGame: '← Back to Word Loop', nav: 'Training navigation', language: 'Language',
      dailyMode: 'Daily', casualMode: 'Casual', campaignMode: 'Campaign',
      intro: 'A small group of words. Understand, recall, then spell.',
      path: 'Study plan', learn: 'Learn new', review: 'Review', groupSize: 'Words per group', fuzzy: 'Unsure',
      speak: 'Pronounce', speechError: 'Pronunciation is unavailable on this device.',
      againHint: 'Learn it again', fuzzyHint: 'Partly familiar', knownHint: 'Recall it clearly',
      noNew: 'You have studied every new word in this deck. Switch to review.', noDue: 'You are caught up on scheduled reviews.',
      retry: 'Try again', learnPhase: 'Understand and recall', spellingPhase: 'Spelling check',
      roundCount: '{done} / {total} words completed',
      retryNote: 'Unfamiliar words return once in this round. Words that still need work stay due for review.',
      finishedDetail: 'Completed {total} words. {known} remembered confidently and {remaining} need more practice.',
      noMeaning: 'Look up a meaning or import one before rating your recall.',
      setup: 'Start training', import: 'Import file', selectDeck: 'Choose a deck', starter: 'Starter deck', imported: 'Imported words', saved: 'Favorites',
      direction: 'Training direction', mixed: 'Mixed practice', forward: 'English to Chinese', reverse: 'Chinese to English',
      mixedCopy: 'Recall, then spell', forwardCopy: 'Recall the meaning', reverseCopy: 'Spell the English word',
      study: 'Start review', practice: 'Free practice', dueNote: 'Up to {count} words',
      reverseDueNote: 'Up to {count} words with Chinese meanings', practiceNote: 'Nothing is due in this direction. Free practice is available.',
      noChinese: 'Chinese-to-English practice needs Chinese meanings. Import a list that includes them.',
      mixedFallback: 'This round uses English prompts. Add Chinese meanings for spelling cards.',
      fileHelp: 'UTF-8 TXT, TSV, or CSV. Use one word per line, separated from its meaning by a tab or CSV comma. Up to 1 MB per file.',
      progressTitle: 'Your progress', today: 'Reviewed today', due: 'Due in this deck', streak: 'Day streak',
      mastery: 'Remembered in this deck', activity: 'Last 7 days', dayCount: '{count} words reviewed on {date}',
      library: 'Word list', search: 'Search words or meanings', total: '{count} words', shown: '{count} / {total} words', more: 'Show more',
      emptyImported: 'Import a list with meanings to start practicing.', emptySaved: 'Star a word in Word Loop to add it here.',
      noSearch: 'No matching words.', remembered: 'Remembered', reviewAgain: 'Needs practice', newWord: 'New',
      importResult: '{added} added, {updated} updated, {skipped} rows skipped.',
      session: 'Practice round', roundProgress: 'Round progress', position: 'Card {index} / {total}',
      recall: 'Recall the meaning, then flip the card.', spell: 'Spell the English word', check: 'Check spelling', reveal: 'Show meaning', showWord: 'Show answer',
      correct: 'Correct · {word}', incorrect: 'Correct spelling: {word}', next: 'Next card',
      missing: 'There’s no local meaning for this word yet.', lookup: 'Look up online', looking: 'Looking up the meaning…', lookupError: 'Chinese meaning is currently unavailable. Try again online.',
      again: 'Forgot', known: 'Remembered', back: 'Back to words', complete: 'Round complete', finished: 'Practiced {total} words and recalled or spelled {known} correctly.',
      offlineReady: 'Training is ready for offline use.', offlineStatus: 'You’re offline. Words with meanings are still available.', onlineStatus: 'You’re back online.',
      updateReady: 'A new training page is ready.', refreshApp: 'Refresh', refresh: 'Refresh'
    }
  };

  if (window.WordLoopI18n) WordLoopI18n.extend("training", TEXT);

  const el = name => document.getElementById('training' + name);
  const isChinese = text => /[\u3400-\u9fff]/.test(text || '');
  const language = () => window.WordLoopI18n ? WordLoopI18n.language() : 'zh';
  function copy(key, values = {}) {
    return (TEXT[language()][key] || key).replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }
  window.t = copy;

  class TrainingPage {
    constructor() {
      this.deck = 'starter';
      this.direction = 'mixed';
      this.path = 'learn';
      this.groupSize = 5;
      this.limit = 24;
      this.round = [];
      this.index = 0;
      this.known = 0;
      this.bind();
      try {
        const savedSize = Number(localStorage.getItem('word-chain-loop:training-group:v1'));
        if ([5, 10, 20].includes(savedSize)) this.groupSize = savedSize;
      } catch (error) { /* use the default group size */ }
      el('GroupSize').value = this.groupSize;
      let preferred;
      try { preferred = localStorage.getItem(LANGUAGE_KEY); } catch (error) { /* use page language */ }
      this.applyLanguage(preferred);
    }

    bind() {
      document.querySelectorAll('[data-training-path]').forEach(button => button.addEventListener('click', () => {
        this.path = button.dataset.trainingPath;
        this.renderSetup();
      }));
      el('GroupSize').addEventListener('change', () => {
        this.groupSize = Number(el('GroupSize').value);
        try { localStorage.setItem('word-chain-loop:training-group:v1', this.groupSize); } catch (error) { /* use in this session */ }
        this.renderSetup();
      });
      el('Speak').addEventListener('click', () => this.speak());
      const origin = new URLSearchParams(window.location.search).get('from');
      if (['android', 'ios', 'harmony'].includes(origin)) {
        document.querySelectorAll('[data-training-return]').forEach(link => {
          link.href = './word-chain-game-' + origin + '.html' + link.search;
        });
      }
      document.querySelectorAll('[data-training-language]').forEach(button => button.addEventListener('click', () => {
        this.applyLanguage(button.dataset.trainingLanguage, true);
      }));
      document.querySelectorAll('[data-training-deck]').forEach(button => button.addEventListener('click', () => {
        this.deck = button.dataset.trainingDeck;
        this.limit = 24;
        el('Search').value = '';
        this.setStatus();
        this.renderOverview();
      }));
      document.querySelectorAll('[name="trainingDirection"]').forEach(input => input.addEventListener('change', () => {
        if (input.checked) this.direction = input.value;
        this.renderSetup();
      }));
      el('Import').addEventListener('click', () => el('File').click());
      el('File').addEventListener('change', () => {
        const file = el('File').files[0];
        el('File').value = '';
        if (file) this.import(file);
      });
      el('Search').addEventListener('input', () => { this.limit = 24; this.renderLibrary(); });
      el('More').addEventListener('click', () => { this.limit += 24; this.renderLibrary(); });
      el('Begin').addEventListener('click', () => this.begin());
      el('Reveal').addEventListener('click', () => this.reveal());
      el('Spelling').addEventListener('submit', event => {
        event.preventDefault();
        if (el('SpellingInput').value.trim()) this.reveal(el('SpellingInput').value);
      });
      el('Again').addEventListener('click', () => this.grade('forgot'));
      el('Fuzzy').addEventListener('click', () => this.grade('fuzzy'));
      el('Known').addEventListener('click', () => this.grade('known'));
      el('Next').addEventListener('click', () => this.grade(this.correct ? 'known' : 'forgot'));
      el('Lookup').addEventListener('click', () => this.lookup());
      for (const button of [el('Back'), el('FinishBack')]) button.addEventListener('click', () => {
        this.round = [];
        this.render();
        el('Begin').focus();
      });
      window.addEventListener('word-training-change', () => {
        if (!this.round.length) this.renderOverview();
      });
    }

    applyLanguage(next, save = false) {
      document.documentElement.lang = WordLoopI18n.htmlLanguage(next);
      document.title = copy('title') + ' · ' + WordLoopI18n.brand();
      if (save) {
        try { localStorage.setItem(LANGUAGE_KEY, language()); } catch (error) { /* the current page still switches */ }
      }
      for (const [attribute, output] of [['text', 'textContent'], ['aria', 'aria-label'], ['placeholder', 'placeholder']]) {
        document.querySelectorAll('[data-training-' + attribute + ']').forEach(node => {
          const value = copy(node.getAttribute('data-training-' + attribute));
          if (output === 'textContent') node.textContent = value;
          else node.setAttribute(output, value);
        });
      }
      document.querySelectorAll('[data-training-language]').forEach(button => {
        const selected = button.dataset.trainingLanguage === language();
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      document.querySelectorAll('[data-local-brand]').forEach(node => { node.textContent = WordLoopI18n.brand(); });
      this.render();
      store.refreshLanguage();
      window.pwaController?.refreshLanguage();
    }

    get words() {
      return this.deck === 'starter' ? Object.keys(STARTER) : Object.keys(store.state[this.deck]).sort();
    }

    meanings(word) {
      const imported = store.state.imported[word];
      const favorite = store.state.saved[word];
      return {
        zh: (isChinese(imported?.gloss) ? imported.gloss : '') || imported?.zh || favorite?.zh || (Object.hasOwn(STARTER, word) ? STARTER[word] : ''),
        en: (imported?.gloss && !isChinese(imported.gloss) ? imported.gloss : '') || imported?.en || favorite?.en || ''
      };
    }

    queue(words = this.words) {
      const today = day();
      const due = word => store.state.reviews[word]?.due || today;
      const eligible = this.direction === 'reverse' ? words.filter(word => this.meanings(word).zh) : words;
      const scheduled = eligible.filter(word => this.path === 'learn' ?
        !store.state.reviews[word] : store.state.reviews[word] && due(word) <= today)
        .sort((a, b) => due(a).localeCompare(due(b)));
      return { words: scheduled, practice: false };
    }

    buildRound(words) {
      const selected = words.slice(0, this.groupSize);
      const cards = selected.map(word => ({ word, direction: this.direction === 'reverse' ? 'reverse' : 'forward' }));
      if (this.direction === 'mixed') {
        cards.push(...selected.filter(word => this.meanings(word).zh).map(word => ({ word, direction: 'reverse' })));
      }
      return cards;
    }

    async import(file) {
      if (this.importing) return;
      this.importing = true;
      el('Import').disabled = true;
      this.renderSetup();
      try {
        const result = await store.importFile(file);
        this.deck = 'imported';
        this.path = 'learn';
        el('Search').value = '';
        this.limit = 24;
        this.setStatus('importResult', result);
      } catch (error) { this.showError(error); }
      finally {
        this.importing = false;
        el('Import').disabled = false;
        this.renderOverview();
      }
    }

    begin() {
      if (this.importing) return;
      const selection = this.queue();
      this.round = this.buildRound(selection.words);
      if (!this.round.length) return;
      this.practice = selection.practice;
      this.index = 0;
      this.known = 0;
      this.completed = new Set();
      this.outcomes = new Map();
      this.totalWords = new Set(this.round.map(card => card.word)).size;
      this.resetCard();
      this.setStatus();
      this.render();
      window.scrollTo(0, 0);
      this.focusCard();
    }

    resetCard() {
      this.revealed = false;
      this.correct = false;
      this.lookupState = '';
      el('SpellingInput').value = '';
    }

    focusCard() {
      const card = this.round[this.index];
      (card?.direction === 'reverse' ? el('SpellingInput') : card ? el('Reveal') : el('FinishBack')).focus({ preventScroll: true });
    }

    reveal(answer = '') {
      const card = this.round[this.index];
      if (!card || this.revealed) return;
      this.correct = card.direction === 'reverse' && cleanWord(answer) === card.word;
      this.revealed = true;
      this.renderCard();
      (card.direction === 'reverse' ? el('Next') : el('Again')).focus();
    }

    speak() {
      const card = this.round[this.index];
      if (!card || (card.direction === 'reverse' && !this.revealed)) return;
      if (!window.speechSynthesis) {
        el('RoundStatus').textContent = copy('speechError');
        return;
      }
      const speech = new SpeechSynthesisUtterance(card.word);
      speech.lang = 'en-US';
      speech.rate = .85;
      speech.onerror = event => {
        if (event.error !== 'interrupted' && event.error !== 'canceled') el('RoundStatus').textContent = copy('speechError');
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(speech);
    }

    async grade(quality) {
      const round = this.round;
      const card = round[this.index];
      if (!card || !this.revealed || this.grading) return;
      this.grading = true;
      try {
        const rank = { known: 0, fuzzy: 1, forgot: 2 };
        const prior = this.outcomes.get(card.word) || 'known';
        const outcome = rank[quality] > rank[prior] ? quality : prior;
        const upcoming = round.slice(this.index + 1);
        const retry = quality !== 'known' && !card.retry;
        if (!retry && !upcoming.some(item => item.word === card.word)) {
          await store.recordReview(card.word, outcome === 'known', false, outcome);
        }
        if (this.round !== round) return;
        this.outcomes.set(card.word, outcome);
        if (retry) {
          round.splice(Math.min(round.length, this.index + 3), 0, { ...card, retry: true });
        } else if (!upcoming.some(item => item.word === card.word)) {
          this.completed.add(card.word);
          if (outcome === 'known') this.known++;
        }
        this.index++;
        this.resetCard();
        this.setStatus();
        this.renderCard();
        this.focusCard();
      } catch (error) { this.showError(error); }
      finally { this.grading = false; }
    }

    async lookup() {
      const card = this.round[this.index];
      if (!card || this.lookupState === 'looking') return;
      this.lookupState = 'looking';
      this.renderCard();
      try {
        const data = await window.wordDefinitionService.lookup(card.word);
        await store.rememberDefinition(data);
        if (data.translationPromise) {
          await data.translationPromise;
          await store.rememberDefinition(data);
        }
        if (this.round[this.index] !== card) return;
        this.lookupState = this.meanings(card.word).zh || data.chinese ? '' : 'lookupError';
      } catch (error) {
        if (this.round[this.index] !== card) return;
        this.lookupState = 'lookupError';
      }
      this.renderCard();
    }

    setStatus(key, values) {
      this.status = key ? { key, values } : null;
      this.renderStatus();
    }

    showError(error) {
      this.status = { error };
      this.renderStatus();
    }

    renderStatus() {
      const error = this.status?.error;
      const text = error ? store.errorMessage(error) : this.status ? copy(this.status.key, this.status.values) : '';
      for (const name of ['Status', 'RoundStatus']) {
        el(name).textContent = text;
        el(name).dataset.error = String(Boolean(error));
      }
    }

    renderSetup(words = this.words) {
      const selected = this.queue(words);
      const reviews = store.state.reviews;
      el('NewCount').textContent = words.filter(word => !reviews[word]).length;
      el('ReviewCount').textContent = words.filter(word => reviews[word] && reviews[word].due <= day()).length;
      document.querySelectorAll('[data-training-path]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.trainingPath === this.path));
      });
      el('Begin').textContent = copy(this.path === 'learn' ? 'learn' : 'study');
      el('Begin').disabled = this.importing || !selected.words.length;
      const withoutChinese = selected.words.length && !selected.words.some(word => this.meanings(word).zh);
      const available = words.filter(word => this.path === 'learn' ? !reviews[word] : reviews[word] && reviews[word].due <= day());
      el('QueueNote').textContent = this.direction === 'reverse' && available.length && !selected.words.length ? copy('noChinese') :
        this.direction === 'mixed' && withoutChinese ? copy('mixedFallback') :
        selected.words.length ? copy(this.direction === 'reverse' ? 'reverseDueNote' : 'dueNote', { count: Math.min(this.groupSize, selected.words.length) }) :
        words.length ? copy(this.path === 'learn' ? 'noNew' : 'noDue') : '';
    }

    renderProgress(words) {
      const today = day();
      const checkIn = store.state.checkIn;
      const reviews = store.state.reviews;
      const remembered = words.filter(word => reviews[word]?.stage > 0).length;
      el('TodayCount').textContent = checkIn.date === today ? checkIn.count : 0;
      el('Streak').textContent = checkIn.date === today || checkIn.date === day(-1) ? checkIn.streak : 0;
      el('Due').textContent = words.filter(word => reviews[word] && reviews[word].due <= today).length;
      el('MasteryBar').max = words.length || 1;
      el('MasteryBar').value = remembered;
      el('MasteryValue').textContent = remembered + ' / ' + words.length;
      const week = Array.from({ length: 7 }, (_, i) => {
        const date = day(i - 6);
        return { date, count: store.state.activity[date] || 0 };
      });
      const max = Math.max(1, ...week.map(item => item.count));
      el('Week').replaceChildren(...week.map(({ date, count }) => {
        const item = document.createElement('li');
        const total = document.createElement('span');
        const bar = document.createElement('span');
        const number = document.createElement('time');
        item.className = 'training-day' + (date === today ? ' is-today' : '');
        item.setAttribute('aria-label', copy('dayCount', { date, count }));
        item.title = copy('dayCount', { date, count });
        total.textContent = count;
        bar.className = 'training-day-bar';
        bar.style.setProperty('--bar-height', Math.round(count / max * 36) + 'px');
        number.dateTime = date;
        number.textContent = date.slice(-2);
        item.append(total, bar, number);
        return item;
      }));
    }

    renderLibrary(words = this.words) {
      const focused = document.activeElement?.closest('#trainingList [data-favorite-word]');
      const query = el('Search').value.trim().toLowerCase();
      const found = !query ? words : words.filter(word => {
        const { zh, en } = this.meanings(word);
        return word.includes(query) || zh.toLowerCase().includes(query) || en.toLowerCase().includes(query);
      });
      el('LibraryCount').textContent = copy(query ? 'shown' : 'total', { count: found.length, total: words.length });
      el('Empty').textContent = !words.length ? copy(this.deck === 'saved' ? 'emptySaved' : 'emptyImported') :
        !found.length ? copy('noSearch') : '';
      el('More').hidden = found.length <= this.limit;
      const rows = found.slice(0, this.limit).map(word => {
        const row = document.createElement('li');
        const name = document.createElement('strong');
        const meaning = document.createElement('span');
        const status = document.createElement('span');
        const star = document.createElement('button');
        const definition = this.meanings(word);
        const review = store.state.reviews[word];
        name.textContent = word;
        name.lang = 'en';
        meaning.className = 'library-meaning';
        meaning.textContent = definition.zh || definition.en || '—';
        status.className = 'training-word-state';
        status.dataset.state = review?.stage > 0 ? 'remembered' : review ? 'reviewAgain' : 'newWord';
        status.textContent = copy(status.dataset.state);
        star.className = 'word-save';
        star.type = 'button';
        star.dataset.favoriteWord = word;
        store.paintFavorite(star);
        row.append(name, meaning, status, star);
        return row;
      });
      el('List').replaceChildren(...rows);
      if (focused) {
        const replacement = rows.find(row => row.lastElementChild.dataset.favoriteWord === focused.dataset.favoriteWord);
        (replacement?.lastElementChild || el('Search')).focus({ preventScroll: true });
      }
    }

    renderOverview() {
      document.querySelectorAll('[data-training-deck]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.trainingDeck === this.deck));
      });
      const words = this.words;
      this.renderSetup(words);
      this.renderProgress(words);
      this.renderLibrary(words);
    }

    renderCard() {
      const card = this.round[this.index];
      el('Position').textContent = copy('roundCount', { done: this.completed.size, total: this.totalWords });
      el('RoundBar').max = this.totalWords;
      el('RoundBar').value = this.completed.size;
      el('Card').hidden = !card;
      el('Result').hidden = Boolean(card);
      if (!card) {
        el('Finished').textContent = copy('finishedDetail', { total: this.totalWords, known: this.known, remaining: this.totalWords - this.known });
        return;
      }
      const reverse = card.direction === 'reverse';
      const local = this.meanings(card.word);
      const cached = this.revealed && !reverse ? window.wordDefinitionService.cached(card.word) : null;
      const zh = local.zh || cached?.chinese;
      const en = local.en || cached?.english;
      el('Card').dataset.direction = card.direction;
      el('CardDirection').textContent = copy(card.retry ? 'retry' : reverse ? 'spellingPhase' : 'learnPhase');
      el('Prompt').textContent = reverse ? local.zh : card.word;
      el('Prompt').lang = reverse ? 'zh-CN' : 'en';
      el('CardSave').hidden = reverse && !this.revealed;
      el('Speak').hidden = reverse && !this.revealed;
      el('CardSave').dataset.favoriteWord = card.word;
      store.paintFavorite(el('CardSave'));
      el('Recall').textContent = reverse ? '' : copy('recall');
      el('Recall').hidden = reverse || this.revealed;
      el('Spelling').hidden = !reverse || this.revealed;
      el('Reveal').textContent = copy(reverse ? 'showWord' : 'reveal');
      el('Reveal').hidden = this.revealed;
      el('Answer').hidden = !this.revealed;
      el('Grade').hidden = reverse;
      for (const name of ['Again', 'Fuzzy', 'Known']) el(name).disabled = !reverse && !zh && !en;
      el('Next').hidden = !reverse;
      el('Lookup').hidden = reverse || Boolean(zh);
      el('Lookup').disabled = this.lookupState === 'looking';
      el('Meaning').dataset.result = reverse ? this.correct ? 'correct' : 'incorrect' : '';
      el('Meaning').textContent = reverse ? copy(this.correct ? 'correct' : 'incorrect', { word: card.word }) :
        (zh || [en, this.lookupState ? copy(this.lookupState) : !en ? copy('noMeaning') : ''].filter(Boolean).join('\n'));
      const example = Object.hasOwn(EXAMPLES, card.word) ? EXAMPLES[card.word] :
        [store.state.imported[card.word]?.example || store.state.saved[card.word]?.example || cached?.example || '', ''];
      el('Context').hidden = !example[0];
      const parts = example[0].split(new RegExp('(\\b' + card.word + '\\b)', 'gi'));
      el('Example').replaceChildren(...parts.map(part => {
        if (part.toLowerCase() !== card.word) return document.createTextNode(part);
        const mark = document.createElement('mark');
        mark.textContent = part;
        return mark;
      }));
      el('ExampleMeaning').textContent = example[1];
    }

    render() {
      const inRound = this.round.length > 0;
      el('Overview').hidden = inRound;
      el('Round').hidden = !inRound;
      if (inRound) this.renderCard();
      else this.renderOverview();
      this.renderStatus();
    }
  }

  new TrainingPage();
})();
