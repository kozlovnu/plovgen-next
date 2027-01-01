scenes["scene_7_intervention"] = {
  name: "Вмешательство",
  text: `Ты готовишь, когда один из представителей фракции подходит.<br>
  — Позволь нам внести кое-что свое...`,
  img: "images/scene_7_intervention.webp",
  choices: [
    {
      text: "Отказать",
      effect: () => { state.interventionResponse = "reject"; determineScene7Outcome(); }
    },
    {
      text: "Разрешить вмешательство",
      effect: () => { state.interventionResponse = "accept"; determineScene7Outcome(); }
    },
    {
      text: "Объединить вкусы Даром Памяти",
      condition: () => state.hasMemoryGift,
      effect: () => { state.interventionResponse = "unite"; determineScene7Outcome(); }
    }
  ]
};
