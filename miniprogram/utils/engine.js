/**
 * 《致命诱惑》游戏引擎 - 微信小程序版
 */

class GameEngine {
  constructor(chapterData, playerName = '我', pageContext) {
    this.chapter = chapterData;
    this.playerName = playerName;
    this.pageContext = pageContext;
    this.currentNodeId = null;
    this.currentDialogueIndex = 0;
    this.typeTimer = null;
    this.typeSpeed = 80; // 打字速度（毫秒）
    this.fullText = '';
    this.charIndex = 0;

    // 游戏状态
    this.state = {
      affection: { qinwuyang: 0 },
      items: [],
      unlockedEndings: [],
      currentChapter: chapterData.id,
      currentNode: chapterData.startNode
    };

    // 更新主角名字
    this.chapter.characters.moxi.name = playerName;
  }

  // ===== 存档系统 =====
  save() {
    const saveData = {
      state: this.state,
      nodeId: this.currentNodeId,
      dialogueIndex: this.currentDialogueIndex,
      playerName: this.playerName,
      timestamp: Date.now()
    };
    try {
      wx.setStorageSync('fatal_temptation_save', saveData);
      this.showNotification('存档成功');
      return true;
    } catch (e) {
      console.error('存档失败:', e);
      return false;
    }
  }

  load() {
    try {
      const saveData = wx.getStorageSync('fatal_temptation_save');
      if (!saveData) {
        this.showNotification('没有找到存档');
        return false;
      }
      this.state = saveData.state;
      this.currentDialogueIndex = saveData.dialogueIndex;
      this.playerName = saveData.playerName || '我';
      this.chapter.characters.moxi.name = this.playerName;
      this.goToNode(saveData.nodeId);
      this.showNotification('读档成功');
      return true;
    } catch (e) {
      console.error('读档失败:', e);
      return false;
    }
  }

  // ===== 游戏流程 =====
  start() {
    console.log('Starting game with node:', this.chapter.startNode);
    this.goToNode(this.chapter.startNode);
  }

  restart() {
    this.state = {
      affection: { qinwuyang: 0 },
      items: [],
      unlockedEndings: [],
      currentChapter: this.chapter.id,
      currentNode: this.chapter.startNode
    };
    this.currentDialogueIndex = 0;
    this.updatePage({
      showEnding: false,
      dialogueHidden: false,
      showChoices: false
    });
    this.start();
  }

  goToNode(nodeId) {
    console.log('Going to node:', nodeId);
    this.currentNodeId = nodeId;
    this.currentDialogueIndex = 0;
    this.state.currentNode = nodeId;

    const node = this.chapter.nodes[nodeId];
    if (!node) {
      console.error('Node not found:', nodeId);
      return;
    }

    // 切换场景背景
    this.setScene(node.scene);

    // 播放场景音效
    if (node.sound) {
      this.playSound(node.sound);
    }

    // 隐藏选择
    this.updatePage({ showChoices: false, choices: [] });

    // 收集道具
    if (node.items) {
      node.items.forEach(item => {
        if (!this.state.items.find(i => i.id === item.id)) {
          this.state.items.push(item);
          this.showNotification(item.name);
        }
      });
    }

    // 如果是选择节点
    if (node.type === 'choice') {
      this.showChoices(node.choices);
      return;
    }

    // 如果是结局节点
    if (node.type === 'ending') {
      if (node.dialogues.length > 0) {
        this.showDialogue(node.dialogues[0]);
      }
      return;
    }

    // 普通对话节点
    if (node.dialogues.length > 0) {
      this.showDialogue(node.dialogues[0]);
    }
  }

  advance() {
    const node = this.chapter.nodes[this.currentNodeId];
    if (!node) return;

    // 如果是选择节点，不响应点击
    if (node.type === 'choice') return;

    this.currentDialogueIndex++;

    // 还有对话
    if (this.currentDialogueIndex < node.dialogues.length) {
      this.showDialogue(node.dialogues[this.currentDialogueIndex]);
      return;
    }

    // 对话完毕
    if (node.type === 'ending') {
      this.showEndingScreen(node);
      return;
    }

    if (node.next) {
      this.goToNode(node.next);
    }
  }

  // ===== 音效系统 =====
  playSound(soundConfig) {
    console.log('Playing sound:', soundConfig.type);

    // 小程序中使用振动反馈模拟音效
    if (soundConfig.type === 'highheels') {
      this.playHighHeels();
    } else if (soundConfig.type === 'humming') {
      this.playHumming();
    }
  }

  // 高跟鞋脚步声（振动模拟）
  playHighHeels() {
    const delays = [0, 400, 850, 1350, 1900, 2500, 3200, 4000, 4900, 5900];
    delays.forEach((delay) => {
      setTimeout(() => {
        try {
          wx.vibrateShort({ type: 'light' });
        } catch (e) {
          console.log('vibrate not supported');
        }
      }, delay);
    });
  }

  // 哼唱声（振动模拟）
  playHumming() {
    const pattern = [0, 500, 1000, 1500, 2000, 2500, 3000, 3500];
    pattern.forEach(delay => {
      setTimeout(() => {
        try {
          wx.vibrateShort({ type: 'medium' });
        } catch (e) {
          console.log('vibrate not supported');
        }
      }, delay);
    });
  }

  // ===== 场景系统 =====
  setScene(sceneId) {
    const scene = this.chapter.scenes[sceneId];
    if (!scene) return;

    this.updatePage({
      sceneStyle: scene.gradient
    });
  }

  // ===== 对话系统 =====
  showDialogue(dialogue) {
    const charData = this.chapter.characters[dialogue.speaker];

    // 设置角色名
    if (dialogue.speaker === 'narrator') {
      this.updatePage({
        speakerName: '',
        speakerColor: '#aaaaaa'
      });
    } else {
      this.updatePage({
        speakerName: charData.name,
        speakerColor: charData.color
      });
    }

    // 逐字打印
    this.typeText(dialogue.text);
  }

  typeText(text) {
    this.fullText = text;
    this.charIndex = 0;

    // 清除之前的定时器
    if (this.typeTimer) {
      clearInterval(this.typeTimer);
    }

    // 先显示空文本
    this.updatePage({ dialogueText: '' });

    this.typeTimer = setInterval(() => {
      if (this.charIndex < this.fullText.length) {
        this.charIndex++;
        this.updatePage({
          dialogueText: this.fullText.substring(0, this.charIndex)
        });
      } else {
        clearInterval(this.typeTimer);
        this.typeTimer = null;
      }
    }, this.typeSpeed);
  }

  // ===== 选择系统 =====
  showChoices(choices) {
    this.updatePage({
      dialogueHidden: true,
      showChoices: true,
      choices: choices
    });
  }

  selectChoice(choice) {
    console.log('Choice selected:', choice);

    // 处理效果（好感度等）
    if (choice.effect) {
      if (choice.effect.affection) {
        for (const [char, value] of Object.entries(choice.effect.affection)) {
          this.state.affection[char] = (this.state.affection[char] || 0) + value;
        }
      }
    }

    this.updatePage({
      showChoices: false,
      dialogueHidden: false
    });

    if (choice.next) {
      this.goToNode(choice.next);
    }
  }

  // ===== 通知 =====
  showNotification(text) {
    this.updatePage({
      showNotification: true,
      notificationText: text
    });

    setTimeout(() => {
      this.updatePage({ showNotification: false });
    }, 2000);
  }

  // ===== 结局画面 =====
  showEndingScreen(node) {
    const summary = node.summary;

    // 记录解锁
    if (!this.state.unlockedEndings.includes(this.currentNodeId)) {
      this.state.unlockedEndings.push(this.currentNodeId);
    }

    const endingData = {
      showEnding: true,
      endingTitle: summary.title,
      endingItems: summary.items || [],
      endingUnlocks: summary.unlocks || [],
      nextChapter: summary.nextChapter,
      showAffection: node.endingType === 'main',
      hearts: this.renderHearts(this.state.affection.qinwuyang || 0)
    };

    // 延迟显示
    setTimeout(() => {
      this.updatePage(endingData);
    }, 500);
  }

  renderHearts(count) {
    const total = 5;
    const filled = Math.min(count, total);
    let result = '';
    for (let i = 0; i < total; i++) {
      result += i < filled ? '♥' : '♡';
    }
    return result;
  }

  // ===== 更新页面数据 =====
  updatePage(data) {
    if (this.pageContext && this.pageContext.setData) {
      this.pageContext.setData(data);
    }
  }
}

module.exports = { GameEngine };