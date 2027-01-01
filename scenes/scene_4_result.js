scenes["scene_4_result"] = {
  name: "Специя Зирвака",
  text: () => {
    const spice = state.hasZirvak
      ? "Ты получаешь Специю Зирвака — фиолетовый порошок с золотыми вкраплениями."
      : "Ты получаешь Специю Зирвака, но выдохшуюся: фиолетовый цвет поблёк, золото осыпалось. По канону на такой плов не сварить.";
    const mercy = state.hasZirvak && (state.trialMisses || []).length >= 2
      ? "<i>— Нос у тебя плохой, а сердце хорошее. Бери настоящую.</i><br><br>"
      : "";
    return `${mercy}${spice}<br><br>Зирвакус указывает путь: <i>— Иди в Ургут. Там найдёшь Чеснок Забвения.</i>`;
  },
  img: "images/scene_4_result.webp",
  choices: [
    { text: "Отправиться в Ургут", nextScene: "scene_5_start" }
  ]
};
