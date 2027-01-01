scenes["scene_2_start"] = {
  name: "Сцена 2 — Развалины Чорсу (Ташкент)",
  text: () => `Ты выходишь из Убежища. Ветер носит обугленные лепёшки, а купол старого базара Чорсу зияет как череп без кожи.<br>
  Кругом — мрак, выжженные палатки и странный запах — смесь железа, уксуса и тмина.<br><br>
  На стене — выцарапанное сообщение:<br>
  <i>«Плов начинается с лука. Но не всякий лук ведёт к вкусу…»</i><br><br>
  ${state.bunkerLooted || state.stallGone ? "Куда теперь?" : "Перед тобой три направления:"}`,
  img: "images/scene_2_1.webp",
  choices: [
    { text: "Идти к подземному переходу", nextScene: "scene_2_bunker", condition: () => !state.bunkerLooted },
    { text: "Подняться на купол Чорсу", nextScene: "scene_2_dome" },
    { text: "Подойти к торговой палатке со специями", nextScene: "scene_2_stall", condition: () => !state.stallGone },
    { text: "Попробовать уйти", nextScene: "scene_2_exit" }
  ]
};