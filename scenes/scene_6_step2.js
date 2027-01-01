scenes["scene_6_step2"] = {
  name: "Чистота ингредиента",
  text: `— Что ты принёс в знак уважения к Искусству?`,
  img: "images/scene_6_step2.webp",
  choices: [
    { text: "Барбарис", nextScene: "scene_6_ingredient_barberry", condition: () => state.barberry > 0, effect: () => { spendBarberry(); state.gift = "barberry"; } },
    { text: "Чеснок Забвения", nextScene: "scene_6_ingredient_garlic", condition: () => state.hasGarlic, effect: () => { state.gift = "garlic"; } },
    { text: "Поддельный чеснок", nextScene: "scene_6_ingredient_garlic", condition: () => state.hasFakeGarlic, effect: () => { state.gift = "fake_garlic"; } },
    { text: "Специя Зирвака", nextScene: "scene_6_ingredient_zirvak", condition: () => state.hasZirvak, effect: () => { state.gift = "zirvak"; } },
    { text: "Я отказался. У меня Дар Памяти", nextScene: "scene_6_ingredient_memory", condition: () => state.hasMemoryGift, effect: () => { state.gift = "memory"; } }
  ]
};