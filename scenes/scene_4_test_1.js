scenes["scene_4_test_1"] = {
  name: "Испытание Вкуса",
  text: () => `Зирвакус протягивает тебе три флакона:<br><br>
  <b>А</b> — тмин и металл.<br>
  <b>Б</b> — жареный лук, слёзы.<br>
  <b>В</b> — почти без запаха, но покалывает.<br><br>
  Какую специю выбираешь?${state.hasOnion ? "<br><br>Луковица Памяти теплеет, когда рука тянется к флакону Б." : ""}`,
  img: "images/scene_4_test_1.webp",
  choices: [
    { text: "А", nextScene: "scene_4_test_1_fail", condition: () => !triedInTrial("taste_a"), effect: () => missTrial("taste_a") },
    { text: "Б", nextScene: "scene_4_test_2" },
    { text: "В", nextScene: "scene_4_test_1_fail", condition: () => !triedInTrial("taste_v"), effect: () => missTrial("taste_v") }
  ]
};
