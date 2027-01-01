scenes["scene_7_choice_recipe"] = {
  name: "Выбор рецепта",
  text: () => {
    const spices = state.hasZirvak
      ? "Все специи на месте."
      : "Специя Зирвака выдохлась, по канону уже не сварить.";
    let memory = "";
    if (recipeForgotten()) {
      memory = state.path6 === "honest"
        ? "<br><br>Рецепт ушёл вместе с отданным воспоминанием. Но Золотая Сковорода теплеет, и он возвращается строка за строкой."
        : "<br><br>Ты тянешься к старому рецепту и не находишь его: он ушёл вместе с отданным воспоминанием.";
    }
    return `Ты стоишь у пылающего казана. ${spices} Каждый ингредиент — часть пути.${memory}<br><br>Но ты решаешь: каким будет твой плов?`;
  },
  img: "images/scene_7_choice_recipe.webp",
  choices: [
    {text:"Приготовить кабули-палау с Фаридой",condition:()=>state.kabuli,nextScene:"kabuli"},
    {
      text: "Приготовить Плов Единства",
      nextScene: "scene_7_intervention",
      condition: () => canCookClassic(),
      effect: () => { state.recipeStyle = "classic"; }
    },
    {
      text: "Создать Новый Рецепт",
      nextScene: "scene_7_intervention",
      effect: () => { state.recipeStyle = "new"; }
    },
    {
      text: "Варить на сковороде «Для тех, кто ищет»",
      nextScene: "scene_7_final",
      condition: () => state.path6 === "seeker"
    },
    {
      text: "Передать казан другому",
      effect: () => { state.recipeStyle = "refuse"; determineScene7Outcome(); }
    }
  ]
};
