scenes["scene_6_step3"] = {
  name: "Пища для ума",
  text: `— Последний вопрос. Перед тобой две кастрюли:<br>
  В одной — совершенный вкус, но сваренный на лжи.<br>
  В другой — честный плов, но без соли.<br><br>
  Что ты выберешь?`,
  img: "images/scene_6_step3.webp",
  choices: [
    { text: "Идеальный вкус (ложь)", nextScene: "scene_6_mind_false", effect: () => { state.symbolMind = "false_flavor"; } },
    { text: "Честный, но тусклый плов", nextScene: "scene_6_mind_plain", effect: () => { state.symbolMind = "honest_plain"; } },
    { text: "Откажусь. Поищу третий путь", nextScene: "scene_6_mind_third", effect: () => { state.symbolMind = "seek_truth"; } }
  ]
};