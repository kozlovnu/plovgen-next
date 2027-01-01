scenes["scene_7_result_tension"] = {
  name: "Вкус напряжения",
  text: () => `Ты допустил вмешательство. Плов получился, но что-то не так. Кто-то спорит, кто-то покидает зал. Союз хрупок. Ты не жалеешь — но помнишь лица.${state.path6 === "master" && !state.panUsed ? "<br><br>Золотая Сковорода дрожит в руке: одну ошибку она ещё отобьёт." : ""}`,
  img: "images/scene_7_result_tension.webp",
  choices: [
    {
      text: "Уклониться Золотой Сковородой",
      nextScene: "scene_7_intervention",
      condition: () => state.path6 === "master" && !state.panUsed,
      effect: () => { state.panUsed = true; }
    },
    { text: "Финал", nextScene: "scene_7_end" }
  ]
};