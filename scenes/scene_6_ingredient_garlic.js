scenes["scene_6_ingredient_garlic"] = {
  name: () => state.gift === "fake_garlic" ? "Поддельный чеснок" : "Чеснок Забвения",
  text: () => state.gift === "fake_garlic"
    ? "Маски принюхиваются. — Пахнет почти правильно. Почти. Честным мы тебя уже не назовём."
    : "Члены ордена отшатнулись. — Ты заплатил. Мы видим. Ты идёшь глубоко.",
  img: "images/scene_6_ingredient_garlic.webp",
  choices: [{ text: "Продолжить", nextScene: "scene_6_step3" }]
};