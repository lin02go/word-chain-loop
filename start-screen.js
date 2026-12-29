(function() {
  'use strict';

  var START_QUOTES = [
    "No cross, no crown.",
    "Sometime ever, sometime never.",
    "In the dull and boring world, there is also occasional luck.",
    "Treat yourself well.",
    "No fear of words, no fear of years.",
    "Don’t let the past steal your present.",
    "Better late than never.",
    "Stars can’t shine without darkness.",
    "Be cheerful and hopeful.",
    "Have the ability to love oneself, have the strength to love others.",
    "Spend your life in your own way.",
    "Life is short and you deserve to be happy.",
    "Time is that we do not come loose.",
    "You can’t be perfect but you can be unique.",
    "You don’t have time to be timid.",
    "It’s up to you how far you’ll go.",
    "To laugh at yourself is to love yourself.",
    "Make each day your masterpiece.",
    "Travel far enough you meet yourself.",
    "Above all, don’t lie to yourself.",
    "Light tomorrow with today.",
    "Don’t compare your life with others. There’s no comparison between the sun and the moon. They shine when it’s their time.",
    "I am not afraid of tomorrow for I have seen yesterday and love today.",
    "Give free to him when you fall in love and give free to love when you don’t love.",
    "The greatest test of courage on earth is to bear defeat without losing heart.",
    "A man’s best friends are his ten fingers.",
    "Only they who fulfill their duties in everyday matters will fulfill them on great occasions.",
    "The shortest way to do many things is to only one thing at a time.",
    "All things in their being are good for something.",
    "There’s only one corner of the universe you can be sure of improving, and that’s your own self.",
    "Difficult circumstances serve as a textbook of life for people.",
    "The world is like a mirror: Frown at it and it frowns at you; smile, and it smiles too.",
    "Failure is the mother of success.",
    "The reason why a great man is great is that he resolves to be a great man.",
    "Journey of a thousand miles begins with single step.",
    "The first step is as good as half over.",
    "Genius is an infinite capacity for taking pains.",
    "A man is only as good as what he loves.",
    "I know that my future is not just a dream.",
    "Energy and persistent conquer all things.",
    "I will greet this day with love in my heart.",
    "The good seaman is known in bad weather.",
    "Quitters never win and winners never quit.",
    "You’re unique, nothing can replace you.",
    "Understand yourself in order to better understanding others.",
    "Better to light one candle than to curse the darkness.",
    "Victory won’t come to me unless I go to it.",
    "The reason why a great man is great is that he resolves himself to be a great man.",
    "Don’t worry about the vague future, just strive for the clear present.",
    "The best preparation for tomorrow is doing your best today.",
    "Knowledge can change your fate and English can accomplish your future.",
    "A man is not old until regrets take the place of dreams.",
    "Don’t let a little dispute break up a great friendship.",
    "Better to do something imperfectly than to do nothing flawlessly.",
    "Actually it is just in an idea when feel oneself can achieve and cannot achieve.",
    "While there is life there is hope.",
    "Being yourself is an honor, because nobody else can be you.",
    "I can make it through the rain. I can stand up once again on my own.",
    "There are so many beautiful reasons to be happy.",
    "Whether you fail or fly, at least you tried.",
    "Time waits for no one. Treasure every moment you have.",
    "Being entirely honest with oneself is a good exercise.",
    "Pessimism leads to weakness, optimism to power.",
    "You make a life out of what you have, not what you’re missing.",
    "People are lonely because they build walls instead of bridges.",
    "Clear thinking requires courage rather than intelligence.",
    "Inside of every problem lies an opportunity.",
    "If you really look closely, most overnight successes took a long time.",
    "You must expect great things of yourself before you can do them."
  ];

  function StartScreenController() {
    this.screen = document.getElementById('startScreen');
    this.welcomePanel = document.getElementById('startWelcomePanel');
    this.modePicker = document.getElementById('startModePicker');
    this.about = document.getElementById('startAbout');
    this.shell = this.screen.querySelector('.start-shell');
    this.page = document.querySelector('.page');
    this.footer = this.screen.querySelector('.home-footer');
    this.status = document.getElementById('pwaStatus');
    this.lastFocused = null;
    var quote = this.screen.querySelector('.start-quote');
    if (quote) quote.textContent = START_QUOTES[Math.floor(Math.random() * START_QUOTES.length)];
    this.bindUI();
    var params = window.URLSearchParams ? new URLSearchParams(window.location.search) : null;
    var mode = params && params.get('mode');
    if (params && (params.get('challenge') || params.get('daily'))) {
      this.hide();
      document.getElementById('dailyStartBtn').focus({ preventScroll: true });
    } else if (['casual', 'campaign', 'daily'].indexOf(mode) !== -1) {
      document.documentElement.classList.add('has-page-turned');
      this.enterGame(mode, true);
    } else {
      if (mode === 'home') document.documentElement.classList.add('has-page-turned');
      this.show();
    }
  }

  StartScreenController.prototype.bindUI = function() {
    var self = this;
    this.screen.addEventListener('keydown', function(event) {
      if (event.key === 'Tab' || event.key === 'Enter' || event.key === ' ' || event.key.indexOf('Arrow') === 0) {
        self.screen.classList.add('is-keyboard-nav');
      }
    });
    this.screen.addEventListener('pointerdown', function() {
      self.screen.classList.remove('is-keyboard-nav');
    });
    document.getElementById('startGameBtn').addEventListener('click', function() {
      self.showModePicker();
    });
    document.getElementById('startModeBackBtn').addEventListener('click', function() {
      self.showWelcome();
    });
    document.getElementById('startAboutBtn').addEventListener('click', function() {
      self.openAbout();
    });
    document.getElementById('startAboutClose').addEventListener('click', function() {
      self.closeAbout();
    });
    document.getElementById('returnHomeBtn').addEventListener('click', function() {
      window.turnWordLoopPage('backward', function() { self.show(); }, self.screen);
    });
    this.about.addEventListener('click', function(event) {
      if (event.target === self.about) self.closeAbout();
    });

    var modeButtons = document.querySelectorAll('[data-start-mode]');
    for (var i = 0; i < modeButtons.length; i++) {
      modeButtons[i].addEventListener('click', function() {
        self.enterGame(this.getAttribute('data-start-mode'));
      });
    }

    document.addEventListener('keydown', function(event) {
      if (event.key !== 'Escape' || self.screen.hidden || !document.getElementById('accountOverlay').hidden) return;
      if (self.screen.classList.contains('is-launching')) {
        window.webGameMotion.cancelLaunch();
        self.showModePicker();
        return;
      }
      if (!self.about.hidden) self.closeAbout();
      else if (!self.modePicker.hidden) self.showWelcome();
    });
  };

  StartScreenController.prototype.show = function() {
    if (this.footer && this.status) this.footer.appendChild(this.status);
    this.screen.hidden = false;
    this.page.inert = true;
    document.body.classList.add('start-screen-open');
    this.closeAbout(false);
    this.showWelcome();
  };

  StartScreenController.prototype.hide = function() {
    if (this.footer && this.status) document.body.appendChild(this.status);
    this.screen.hidden = true;
    this.page.inert = false;
    document.body.classList.remove('start-screen-open');
    window.scrollTo(0, 0);
  };

  StartScreenController.prototype.showWelcome = function() {
    this.welcomePanel.hidden = false;
    this.modePicker.hidden = true;
    this.screen.classList.remove('is-mode-picking');
    this.screen.scrollTop = 0;
    document.getElementById('startGameBtn').focus({ preventScroll: true });
  };

  StartScreenController.prototype.showModePicker = function() {
    this.welcomePanel.hidden = true;
    this.modePicker.hidden = false;
    this.screen.classList.add('is-mode-picking');
    this.screen.scrollTop = 0;
    var firstMode = this.modePicker.querySelector('[data-start-mode]');
    if (firstMode) firstMode.focus();
  };

  StartScreenController.prototype.openAbout = function() {
    this.lastFocused = document.activeElement;
    this.shell.inert = true;
    this.about.hidden = false;
    document.getElementById('startAboutClose').focus({ preventScroll: true });
  };

  StartScreenController.prototype.closeAbout = function(restoreFocus) {
    this.about.hidden = true;
    this.shell.inert = false;
    if (restoreFocus !== false && this.lastFocused && this.lastFocused.focus) {
      this.lastFocused.focus({ preventScroll: true });
    }
  };

  StartScreenController.prototype.enterGame = function(mode, initial) {
    var self = this;
    function enter() {
      if (window.campaignController) window.campaignController.selectMode(mode, initial);
      self.hide();
      if (mode === 'workshop' && window.workshopController) {
        document.getElementById('workshopOpenBtn').focus({ preventScroll: true });
        window.workshopController.open('create');
        return;
      }
      var focusTarget = mode === 'campaign' ? document.getElementById('campaignContinueBtn') :
        (mode === 'daily' ? document.getElementById('dailyStartBtn') : document.getElementById('wordInput'));
      if (focusTarget && focusTarget.focus) focusTarget.focus({ preventScroll: true });
    }
    if (initial) enter();
    else if (window.webGameMotion) window.webGameMotion.enterMode(mode, enter);
    else window.turnWordLoopPage('forward', enter, this.page);
  };

  window.StartScreenController = StartScreenController;
  window.startScreenController = new StartScreenController();
})();
