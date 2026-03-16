/**
 * 《致命诱惑》游戏引擎
 * 负责：场景切换、对话打印、选择处理、道具系统、好感度系统、存档
 */
class GameEngine {
  constructor(chapterData, playerName = '我') {
    this.chapter = chapterData;
    this.playerName = playerName;
    this.currentNodeId = null;
    this.currentDialogueIndex = 0;
    this.isTyping = false;
    this.typeTimer = null;
    this.typeSpeed = 50; // 逐字打印速度（毫秒）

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

    // DOM 元素缓存
    this.els = {
      sceneBackground: document.getElementById('scene-background'),
      dialoguePanel: document.getElementById('dialogue-panel'),
      speakerName: document.getElementById('speaker-name'),
      dialogueText: document.getElementById('dialogue-text'),
      choicesContainer: document.getElementById('choices-container'),
      itemNotification: document.getElementById('item-notification'),
      itemName: document.getElementById('item-name'),
      endingScreen: document.getElementById('ending-screen'),
      endingTitle: document.getElementById('ending-title'),
      endingContent: document.getElementById('ending-content'),
      restartBtn: document.getElementById('restart-btn'),
      saveBtn: document.getElementById('save-btn'),
      loadBtn: document.getElementById('load-btn'),
      exitBtn: document.getElementById('exit-btn'),
      clickArea: document.getElementById('click-area')
    };

    this.bindEvents();
    // 不再自动开始游戏，等待用户点击开始按钮
  }

  bindEvents() {
    // 点击推进对话
    this.els.clickArea.addEventListener('click', () => this.advance());

    // 存档/读档
    this.els.saveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.save();
    });
    this.els.loadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.load();
    });

    // 重新开始
    this.els.restartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.restart();
    });

    // 退出游戏
    this.els.exitBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.exit();
    });
  }

  // ===== 存档系统 =====
  save() {
    const saveData = {
      state: this.state,
      nodeId: this.currentNodeId,
      dialogueIndex: this.currentDialogueIndex,
      timestamp: Date.now()
    };
    localStorage.setItem('fatal_temptation_save', JSON.stringify(saveData));
    this.showNotification('存档成功');
  }

  load() {
    const raw = localStorage.getItem('fatal_temptation_save');
    if (!raw) {
      this.showNotification('没有找到存档');
      return;
    }
    const saveData = JSON.parse(raw);
    this.state = saveData.state;
    this.currentDialogueIndex = saveData.dialogueIndex;
    this.goToNode(saveData.nodeId);
    this.showNotification('读档成功');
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
    this.els.endingScreen.classList.remove('visible');
    this.els.dialoguePanel.classList.remove('hidden');
    this.els.clickArea.style.pointerEvents = '';
    this.start();
  }

  exit() {
    // 关闭当前窗口或返回上一页
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.close();
    }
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
    console.log('Node data:', node);

    // 切换场景背景
    this.setScene(node.scene);

    // 播放场景音效
    if (node.sound) {
      this.playSound(node.sound);
    }

    // 隐藏选择
    this.els.choicesContainer.classList.remove('visible');

    // 收集道具
    if (node.items) {
      node.items.forEach(item => {
        if (!this.state.items.find(i => i.id === item.id)) {
          this.state.items.push(item);
          this.showItemNotification(item.name);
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
      console.log('This is an ending node, showing dialogue');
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
    // 如果正在打字，立即完成
    if (this.isTyping) {
      this.finishTyping();
      return;
    }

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
      console.log('Dialogues finished, showing ending screen');
      this.showEndingScreen(node);
      return;
    }

    if (node.next) {
      this.goToNode(node.next);
    }
  }

  // ===== 音效系统 =====
  playSound(soundConfig) {
    // 使用 Web Audio API 生成音效
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();

    // 确保 AudioContext 处于运行状态
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    if (soundConfig.type === 'highheels') {
      // 模拟高跟鞋走在硬地上的声音（哒哒哒）
      const playStep = (delay, volume, isLeft) => {
        // 创建噪声缓冲来模拟敲击声
        const bufferSize = ctx.sampleRate * 0.05; // 50ms
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // 生成噪声
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        // 使用滤波器塑造声音
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = isLeft ? 1200 : 1500; // 左右脚略有不同
        filter.Q.value = 5;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(volume, now + delay + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start(now + delay);
      };

      // 播放交替的脚步声（左右左右），越来越远
      let delay = 0;
      let volume = 0.4;
      for (let i = 0; i < 10; i++) {
        playStep(delay, volume, i % 2 === 0); // 左右交替
        delay += 0.35 + i * 0.08; // 间隔越来越长
        volume *= 0.82; // 音量渐弱
      }
    }

    if (soundConfig.type === 'humming') {
      // 恐怖的女人哼唱声
      const duration = soundConfig.duration || 4;

      // 基础低音 drone
      const droneOsc = ctx.createOscillator();
      const droneGain = ctx.createGain();
      droneOsc.type = 'sine';
      droneOsc.frequency.setValueAtTime(220, now); // A3
      droneGain.gain.setValueAtTime(0.08, now);
      droneGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      droneOsc.connect(droneGain);
      droneGain.connect(ctx.destination);
      droneOsc.start(now);
      droneOsc.stop(now + duration);

      // 哼唱旋律 - 恐怖的不稳定音调
      const notes = [261.63, 293.66, 329.63, 293.66, 261.63, 246.94, 261.63]; // C D E D C B C
      const noteDuration = duration / notes.length;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        // 添加轻微颤音使声音更诡异
        const vibrato = ctx.createOscillator();
        const vibratoGain = ctx.createGain();
        vibrato.frequency.value = 5;
        vibratoGain.gain.value = 3;
        vibrato.connect(vibratoGain);
        vibratoGain.connect(osc.frequency);
        vibrato.start(now + i * noteDuration);
        vibrato.stop(now + (i + 1) * noteDuration);

        osc.frequency.setValueAtTime(freq, now + i * noteDuration);
        gain.gain.setValueAtTime(0, now + i * noteDuration);
        gain.gain.linearRampToValueAtTime(0.12, now + i * noteDuration + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (i + 1) * noteDuration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * noteDuration);
        osc.stop(now + (i + 1) * noteDuration);
      });

      // 添加诡异的呼吸声/叹息效果
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseData.length; i++) {
        noiseData[i] = (Math.random() * 2 - 1) * 0.02;
      }
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.value = 800;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, now);
      noiseGain.gain.linearRampToValueAtTime(0.05, now + duration * 0.5);
      noiseGain.gain.linearRampToValueAtTime(0, now + duration);
      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSource.start(now);
    }
  }

  // ===== 场景系统 =====
  setScene(sceneId) {
    const scene = this.chapter.scenes[sceneId];
    if (!scene) return;

    // 重置背景样式
    this.els.sceneBackground.style.background = '';
    this.els.sceneBackground.style.backgroundImage = '';
    this.els.sceneBackground.style.backgroundColor = '';

    // 如果存在图片，优先使用图片背景
    if (scene.image) {
      const img = new Image();
      img.onload = () => {
        this.els.sceneBackground.style.backgroundImage = `url(${scene.image})`;
        this.els.sceneBackground.style.backgroundSize = 'cover';
        this.els.sceneBackground.style.backgroundPosition = 'center';
        this.els.sceneBackground.style.backgroundRepeat = 'no-repeat';
      };
      img.onerror = () => {
        // 图片加载失败时使用渐变色
        this.els.sceneBackground.style.background = scene.gradient;
      };
      img.src = scene.image;
      // 先设置渐变色作为后备
      this.els.sceneBackground.style.background = scene.gradient;
    } else {
      // 否则使用渐变色
      this.els.sceneBackground.style.background = scene.gradient;
    }
  }

  // ===== 对话系统 =====
  showDialogue(dialogue) {
    const charData = this.chapter.characters[dialogue.speaker];

    // 设置角色名
    if (dialogue.speaker === 'narrator') {
      this.els.speakerName.textContent = '';
      this.els.speakerName.style.display = 'none';
    } else {
      this.els.speakerName.textContent = charData.name;
      this.els.speakerName.style.display = 'block';
      this.els.speakerName.style.color = charData.color;
    }

    // 逐字打印
    this.typeText(dialogue.text);
  }

  typeText(text) {
    this.isTyping = true;
    this.els.dialogueText.textContent = '';
    this.fullText = text;
    this.charIndex = 0;

    clearInterval(this.typeTimer);
    this.typeTimer = setInterval(() => {
      if (this.charIndex < this.fullText.length) {
        this.els.dialogueText.textContent += this.fullText[this.charIndex];
        this.charIndex++;
      } else {
        this.finishTyping();
      }
    }, this.typeSpeed);
  }

  finishTyping() {
    clearInterval(this.typeTimer);
    this.els.dialogueText.textContent = this.fullText || '';
    this.isTyping = false;
  }

  // ===== 选择系统 =====
  showChoices(choices) {
    this.els.dialoguePanel.classList.add('hidden');
    this.els.choicesContainer.innerHTML = '';

    choices.forEach(choice => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = choice.text;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectChoice(choice);
      });
      this.els.choicesContainer.appendChild(btn);
    });

    // 延迟显示动画
    requestAnimationFrame(() => {
      this.els.choicesContainer.classList.add('visible');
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

    this.els.choicesContainer.classList.remove('visible');
    this.els.dialoguePanel.classList.remove('hidden');

    if (choice.next) {
      console.log('Going to node:', choice.next);
      this.goToNode(choice.next);
    }
  }

  // ===== 道具通知 =====
  showItemNotification(name) {
    this.els.itemName.textContent = name;
    this.els.itemNotification.classList.add('visible');
    setTimeout(() => {
      this.els.itemNotification.classList.remove('visible');
    }, 2500);
  }

  showNotification(text) {
    this.els.itemName.textContent = text;
    this.els.itemNotification.classList.add('visible');
    setTimeout(() => {
      this.els.itemNotification.classList.remove('visible');
    }, 1500);
  }

  // ===== 结局画面 =====
  showEndingScreen(node) {
    const summary = node.summary;
    this.els.dialoguePanel.classList.add('hidden');
    this.els.clickArea.style.pointerEvents = 'none';

    // 记录解锁
    if (!this.state.unlockedEndings.includes(this.currentNodeId)) {
      this.state.unlockedEndings.push(this.currentNodeId);
    }

    this.els.endingTitle.textContent = summary.title;

    let html = '';

    // 道具
    if (summary.items && summary.items.length > 0) {
      summary.items.forEach(item => {
        html += `<div class="ending-item">道具获得：${item}</div>`;
      });
    }
    // 从 state 中也显示已获得道具
    if (this.state.items.length > 0 && node.endingType === 'main') {
      this.state.items.forEach(item => {
        if (!summary.items || !summary.items.includes(item.name)) {
          html += `<div class="ending-item">道具获得：${item.name}</div>`;
        }
      });
    }

    // 好感度
    if (node.endingType === 'main') {
      const aff = this.state.affection.qinwuyang || 0;
      const hearts = this.renderHearts(aff);
      html += `<div class="ending-affection">好感度：秦舞阳 ${hearts}</div>`;
    }

    // 解锁内容
    if (summary.nextChapter) {
      html += `<div class="ending-unlock">${summary.nextChapter}</div>`;
    }
    if (summary.unlocks) {
      summary.unlocks.forEach(u => {
        html += `<div class="ending-unlock">${u}</div>`;
      });
    }

    this.els.endingContent.innerHTML = html;

    // 延迟显示
    setTimeout(() => {
      this.els.endingScreen.classList.add('visible');
    }, 500);
  }

  renderHearts(count) {
    const total = 5;
    const filled = Math.min(count, total);
    let result = '';
    for (let i = 0; i < total; i++) {
      result += i < filled ? '\u2665' : '\u2661';
    }
    return result;
  }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, chapter1:', typeof chapter1);
  if (typeof chapter1 === 'undefined') {
    console.error('Error: chapter1 data not loaded!');
    return;
  }

  // 开始界面逻辑
  const startScreen = document.getElementById('start-screen');
  const playerNameInput = document.getElementById('player-name');
  const startBtn = document.getElementById('start-btn');

  startBtn.addEventListener('click', () => {
    const playerName = playerNameInput.value.trim() || '我';
    // 隐藏开始界面
    startScreen.classList.add('hidden');
    // 初始化游戏并传递玩家名字
    window.game = new GameEngine(chapter1, playerName);
    // 开始游戏
    window.game.start();
    console.log('Game started with player name:', playerName);
  });

  // 支持回车键开始游戏
  playerNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      startBtn.click();
    }
  });
});
