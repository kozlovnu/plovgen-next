scenes["scene_4_test_1_fail"] = {
  name: "Нос как у супа без соли",
  text: () => `Зирвакус рявкает: <i>— Нос у тебя как у супа без соли!</i> Но продолжает испытание.${trialWarning()}`,
  img: "images/scene_4_test_1_fail.webp",
  choices: [
    { text: "Вернуться к выбору специи", nextScene: "scene_4_test_1" }
  ]
};
