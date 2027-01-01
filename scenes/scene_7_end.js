scenes["scene_7_end"] = {
  name: "Конец",
  text: "Рецепт был не в специях. Он был в людях.<br><br>И теперь ты знаешь это.",
  img: "images/scene_7_end.webp",
  choices: [
    { text: "Вернуться в Убежище", nextScene: "scene_1_start", effect: resetState },
    { text: "Начать новую игру", nextScene: "scene_0_1", effect: resetState }
  ]
};