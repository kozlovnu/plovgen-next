scenes["scene_2_stall"] = {
  name: "Горящая палатка",
  text: `Ты подходишь ближе. Силуэт оказывается псевдоторговцем из клана <b>"Зирвакусов"</b>.<br>
  Он предлагает обмен:<br><br>
  <i>«Я дам тебе <b>Луковицу Памяти</b>, если отдашь мне свой барбарис… или имя твоего Убежища.»</i><br><br>
  Ты ощущаешь, что его голос шепчет специи прямо в мозг.`,
  img: "images/scene_2_4.webp",
  choices: [
    { text: "Отдать барбарис", nextScene: "scene_2_stall_give_barberry", condition: () => state.barberry > 0, effect: () => { spendBarberry(); state.hasOnion = true; state.stallGone = true; } },
    { text: "Отдать имя Убежища", nextScene: "scene_2_stall_give_name", effect: () => { state.isWatched = true; state.stallGone = true; } },
    { text: "Уйти", nextScene: "scene_2_stall_leave", effect: () => { state.stallGone = true; } }
  ]
};