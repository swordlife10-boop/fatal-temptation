/**
 * 《致命诱惑》第一章「WAITING」故事数据
 */
const chapter1 = {
  id: 'chapter1',
  title: '第一章「WAITING」',
  startNode: 'intro_1',
  // 背景场景定义（图片 + 渐变色后备）
  scenes: {
    black: { 
      gradient: 'linear-gradient(180deg, #0a0a0a, #1a1a1a)',
      image: 'assets/scenes/black.jpg'
    },
    bus_evening: { 
      gradient: 'linear-gradient(180deg, #e8713a 0%, #c94b1a 30%, #4a2040 70%, #1a1030 100%)',
      image: 'assets/scenes/bus_evening.jpg'
    },
    bus: { 
      gradient: 'linear-gradient(180deg, #2a2040 0%, #1a1530 50%, #0f0f1a 100%)',
      image: 'assets/scenes/bus.jpg'
    },
    alley: { 
      gradient: 'linear-gradient(180deg, #0a0a1a 0%, #151525 50%, #0a0a10 100%)',
      image: 'assets/scenes/alley.jpg'
    },
    shop_outside: { 
      gradient: 'linear-gradient(180deg, #0a1525 0%, #0a2a4a 40%, #051020 100%)',
      image: 'assets/scenes/shop_outside.jpg'
    },
    shop_inside: {
      gradient: 'linear-gradient(180deg, #2a2010 0%, #1a1508 50%, #0f0a05 100%)',
      image: 'assets/scenes/shop_inside.jpg'
    },
  
    shop_2_firstside: {
      gradient: 'linear-gradient(180deg, #2a2010 0%, #1a1508 50%, #0f0a05 100%)',
      image: 'assets/scenes/jiumuqi1.jpg'
    },

    wawa: {
      gradient: 'linear-gradient(180deg, #2a2010 0%, #1a1508 50%, #0f0a05 100%)',
      image: 'assets/scenes/wawa.jpg'
    },

    wawa1: {
      gradient: 'linear-gradient(180deg, #2a2010 0%, #1a1508 50%, #0f0a05 100%)',
      image: 'assets/scenes/wawa1.jpg'
    },

    ending: { 
      gradient: 'linear-gradient(180deg, #1a0a2a 0%, #0a0520 50%, #050210 100%)',
      image: 'assets/scenes/ending.jpg'
    }
  },
  // 角色颜色
  characters: {
    narrator: { name: '', color: '#aaaaaa' },
    moxi: { name: '我', color: '#6ab0f3' },
    qinwuyang: { name: '秦舞阳', color: '#f0a0c0' }
  },
  // 节点数据
  nodes: {
    // ===== 开场 =====
    intro_1: {
      scene: 'black',
      dialogues: [
        { speaker: 'narrator', text: '生命最不可忍受的，是等待。' },
        { speaker: 'narrator', text: '然而，生命最美好的，是有一个值得等待的人。' },
        { speaker: 'narrator', text: '———本游戏来自《致命诱惑》，作家：九暮琦' }
      ],
      next: 'intro_2'
    },
    intro_2: {
      scene: 'bus_evening',
      dialogues: [
        { speaker: 'narrator', text: '2026年7月7日。这已经是第7天了。' }
      ],
      next: 'bus_1'
    },
    bus_1: {
      scene: 'bus',
      dialogues: [
        { speaker: 'narrator', text: '同一辆车，同一个时间，同一个位置——我已经七次看见坐在最后一排的女人。' },
        { speaker: 'narrator', text: '她拿着星巴克的提米拉苏，露出微笑——那个笑不知道给谁？' },
        { speaker: 'narrator', text: '我只是觉得她每次笑都笑得太标准，像瘆得慌的微笑面具。' }
      ],
      next: 'bus_2'
    },
    bus_2: {
      scene: 'bus',
      dialogues: [
        { speaker: 'narrator', text: '她下车了……' }
      ],
      next: 'choice_1'
    },

    // ===== 选择 1 =====
    choice_1: {
      scene: 'bus',
      type: 'choice',
      dialogues: [],
      choices: [
        { text: '跟上去', next: 'alley_1' },
        { text: '算了，只是陌生人而已', next: 'end_b1' }
      ]
    },

    // ===== 巷道 =====
    alley_1: {
      scene: 'alley',
      sound: { type: 'highheels' },
      dialogues: [
        { speaker: 'narrator', text: '路灯嘶嘶作响，她左拐走进巷道，脚步声越来越远……' }
      ],
      next: 'alley_2'
    },
    alley_2: {
      scene: 'alley',
      dialogues: [
        { speaker: 'narrator', text: '左拐，却差点撞到一堵墙。' },
        { speaker: 'moxi', text: '怎么可能是死路？……她明明是在这拐弯的。' }
      ],
      next: 'choice_2'
    },

    // ===== 选择 2 =====
    choice_2: {
      scene: 'alley',
      type: 'choice',
      dialogues: [],
      choices: [
        { text: '在附近继续找', next: 'shop_entrance' },
        { text: '算了，直接回家', next: 'end_b2' }
      ]
    },

    // ===== 精品屋 =====
    shop_entrance: {
      scene: 'shop_outside',
      sound: { type: 'humming', duration: 4 },
      dialogues: [
        { speaker: 'moxi', text: '……哪里的哼唱声？' },
        { speaker: 'narrator', text: '我发现转角处有一家小小的精品店，蓝色霓虹灯牌——Waiting。' }
      ],
      next: 'shop_1'
    },
    shop_1: {
      scene: 'shop_inside',
      dialogues: [
        { speaker: 'narrator', text: '店内昏黄，架子上摆满各种古旧小物。' },
        { speaker: 'narrator', text: '那个消失的女人就站在柜台中间。' },
      ],
      next: 'choice_3'
    },

    // ===== 选择 3 =====
    choice_3: {
      scene: 'shop_inside',
      type: 'choice',
      dialogues: [],
      choices: [
        { text: '「老板？」（走近）', next: 'shop_2', effect: { affection: { qinwuyang: 1 } } },
        { text: '保持距离，假装走错店。', next: 'end_b1' }
      ]
    },

    shop_2: {
      scene: 'shop_inside',
      dialogues: [
        { speaker: 'qinwuyang', text: '请稍等，我还没把蛋糕拿给小姐。' },
        { speaker: 'narrator', text: '货架最尽头还有间垂着帘的小房子，隐约可见一个穿红色衣服的女孩，背对着门坐。' }
      ],
      next: 'shop_2_first'
    },

    shop_2_first: {
      scene: 'jiumuqi1.jpg',
      dialogues: [
        { speaker: 'moxi', text: '还有人？' },
        { speaker: 'moxi', text: '……大半夜怎么有人穿得像女鬼？' }
      ],
      next: 'shop_2_cold'
    },

    shop_2_cold: {
      scene: 'shop_inside',
      dialogues: [
        { speaker: 'narrator', text: '秦舞阳送去蛋糕，不一会又走回柜台。' },
        { speaker: 'qinwuyang', text: '需要什么帮忙？' }
      ],
      next: 'shop_3'
    },

    shop_3: {
      scene: 'wawa',
      dialogues: [
        { speaker: 'moxi', text: '我小外甥女要过生日……' },
        { speaker: 'narrator', text: '看见架子上摆着古旧发簪、红绣鞋……还有一对手掌大的布偶娃娃，穿着中国传统新娘装，做工精致。' },
        { speaker: 'qinwuyang', text: '你有眼光，这对娃娃不错。只是千万不要把它们放在月光下，也不要分开她们。' },
        { speaker: 'moxi', text: '……为什么？' },
        { speaker: 'qinwuyang', text: '我担心她们醒过来会不乖哦。' }
      ],
      next: 'choice_4'
    },

    // ===== 选择 4（关键） =====
    choice_4: {
      scene: 'wawa',
      type: 'choice',
      dialogues: [],
      choices: [
        { text: '「哈哈，那我还真买了。」', next: 'buy_doll' },
        { text: '「……这也太奇怪了，我不敢买了。」', next: 'end_b3' }
      ]
    },

    // ===== 购买娃娃 =====
    buy_doll: {
      scene: 'wawa1',
      dialogues: [
        { speaker: 'narrator', text: '秦舞阳熟练地包装，打上白色礼花。' },
        { speaker: 'moxi', text: '谢谢老板。' },
        { speaker: 'qinwuyang', text: '不客气，你可以叫我秦舞阳。' },
      ],
      next: 'chapter_end',
      items: [{ id: 'doll_pair', name: '一对布偶娃娃' }]
    },

    // ===== 章节结束 =====
    chapter_end: {
      scene: 'ending',
      type: 'ending',
      dialogues: [
        { speaker: 'narrator', text: '今天，是一个美好的开始。' },
        { speaker: 'narrator', text: '我不知道，那扇门打开的那一刻，有什么东西也跟着醒来了。' }
      ],
      endingType: 'main',
      summary: {
        title: '第一章「WAITING」—— 完',
        items: ['一对布偶娃娃'],
        nextChapter: '第二章解锁：娃娃说话了'
      }
    },

    // ===== 支线结局 =====
    end_b1: {
      scene: 'black',
      type: 'ending',
      dialogues: [
        { speaker: 'narrator', text: '有些人惊鸿一瞥，从你一生的某刻偶现。有些人平庸无奇，注定……你就是个胆小的凡人。' }
      ],
      endingType: 'branch',
      summary: {
        title: '支线结局：错过',
        unlocks: ['解锁隐藏日记'],
        items: [],
        nextChapter: null
      }
    },
    end_b2: {
      scene: 'black',
      type: 'ending',
      dialogues: [
        { speaker: 'narrator', text: '第二天，我回到原地，发现了一张小纸条夹在路灯柱上。' }
      ],
      endingType: 'branch',
      summary: {
        title: '支线结局：第二天的便条',
        unlocks: [],
        items: ['秦舞阳的便条'],
        nextChapter: null
      }
    },
    end_b3: {
      scene: 'ending',
      type: 'ending',
      dialogues: [
        { speaker: 'moxi', text: '我转身离开，今晚就当是一个梦。' },
        { speaker: 'narrator', text: '哎……真是胆小的人呀。' }
      ],
      endingType: 'branch',
      summary: {
        title: '谨慎线：你本可以不买那对娃娃。',
        unlocks: ['解锁隐藏结局'],
        items: [],
        nextChapter: null
      }
    }
  }
};
