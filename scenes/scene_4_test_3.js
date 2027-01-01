scenes["scene_4_test_3"] = {
  name: "Испытание Сердца",
  text: "Зирвакус задаёт вопрос: У тебя один ингредиент. Дать другу или оставить для Плова Единства?",
  img: "images/scene_4_test_3.webp",
  choices: [
    { text: "Отдать другу", nextScene: "scene_4_result", setFlags: { zMoralChoice: "altruism" }, effect: () => { state.hasZirvak = !spiceIsStale(); } },
    { text: "Сохранить для плова", nextScene: "scene_4_result", setFlags: { zMoralChoice: "selfishness" }, effect: () => { state.hasZirvak = !spiceIsStale(); } }
  ]
};
