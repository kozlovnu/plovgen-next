scenes["scene_4_test_2"] = {
  name: "Испытание Огня",
  text: () => "Выбери, чем разжечь казан: Кизяк и масло, Древесина и кирпич, Очищенные косточки урюка." + (state.samsa ? "<br><br>Из кармана пахнет самсой. Ты вспоминаешь, чем пекарь топил тандыр." : ""),
  img: "images/scene_4_test_2.webp",
  choices: [
    { text: "Кизяк и масло", nextScene: "scene_4_test_2_fail", condition: () => !triedInTrial("fire_dung"), effect: () => missTrial("fire_dung") },
    { text: "Древесина и кирпич", nextScene: "scene_4_test_2_fail", condition: () => !triedInTrial("fire_wood"), effect: () => missTrial("fire_wood") },
    { text: "Очищенные косточки урюка", nextScene: "scene_4_test_3" }
  ]
};
