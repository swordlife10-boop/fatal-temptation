// pages/index/index.js
const { chapter1 } = require('../../data/chapter1');
const { GameEngine } = require('../../utils/engine');

Page({
  data: {
    // 开始界面
    startScreenHidden: false,
    playerName: '',

    // 场景
    sceneStyle: 'linear-gradient(180deg, #0a0a0a, #1a1a1a)',

    // 对话
    dialogueHidden: false,
    speakerName: '',
    speakerColor: '#aaaaaa',
    dialogueText: '',

    // 选择
    showChoices: false,
    choices: [],

    // 通知
    showNotification: false,
    notificationText: '',

    // 结局
    showEnding: false,
    endingTitle: '',
    endingItems: [],
    endingUnlocks: [],
    nextChapter: '',
    showAffection: false,
    hearts: ''
  },

  // 游戏引擎实例
  game: null,

  onLoad() {
    console.log('Page loaded');
  },

  onNameInput(e) {
    this.setData({
      playerName: e.detail.value
    });
  },

  onStartTap() {
    // 点击开始界面的处理（可选）
  },

  startGame() {
    const playerName = this.data.playerName.trim() || '我';
    console.log('Starting game with player name:', playerName);

    // 隐藏开始界面
    this.setData({
      startScreenHidden: true
    });

    // 初始化游戏引擎
    this.game = new GameEngine(chapter1, playerName, this);

    // 开始游戏
    this.game.start();
  },

  onTap() {
    // 推进对话
    if (this.game) {
      this.game.advance();
    }
  },

  selectChoice(e) {
    const choice = e.currentTarget.dataset.choice;
    if (this.game && choice) {
      this.game.selectChoice(choice);
    }
  },

  saveGame() {
    if (this.game) {
      this.game.save();
    }
  },

  loadGame() {
    if (this.game) {
      // 先显示游戏界面
      this.setData({
        startScreenHidden: true
      });
      this.game.load();
    }
  },

  exitGame() {
    wx.showModal({
      title: '提示',
      content: '确定要退出游戏吗？',
      success: (res) => {
        if (res.confirm) {
          // 退出到开始界面
          this.setData({
            startScreenHidden: false,
            playerName: '',
            dialogueText: '',
            speakerName: '',
            showChoices: false,
            showEnding: false
          });
          this.game = null;
        }
      }
    });
  },

  restart() {
    if (this.game) {
      this.game.restart();
    }
  }
});