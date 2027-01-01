scenes["scene_5_mask"] = {
  name: "Торговец в противогазе",
  text: () => `Он протягивает почти идеальный чеснок. — Подделка. Но тебя не проклянут.<br><br>
  Он просит 10 крышек и жменю тмина.${state.caps >= 10 ? "" : " Тмин у тебя есть, а крышек ни одной."}`,
  img: "images/scene_5_mask.webp",
  choices: [
    {
      text: "Отдать 10 крышек и специи",
      nextScene: "scene_5_mask_result",
      condition: () => state.caps >= 10 && state.hasCumin,
      effect: () => {
        state.caps -= 10;
        state.hasCumin = false;
        state.hasFakeGarlic = true;
      }
    },
    { text: "Отойти от лавки", nextScene: "scene_5_start" }
  ]
};
