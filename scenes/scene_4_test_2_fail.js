scenes["scene_4_test_2_fail"] = {
  name: "Неровный жар",
  text: () => `Жар неравномерный, специи начинают гореть. Зирвакус кряхтит, но даёт тебе ещё один шанс.${trialWarning()}`,
  img: "images/scene_4_test_2_fail.webp",
  choices: [
    { text: "Вернуться к выбору топлива", nextScene: "scene_4_test_2" }
  ]
};
