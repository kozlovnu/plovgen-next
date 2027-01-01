scenes["scene_7_result_fusion"] = {
  name: "Фьюжн",
  text: () => `${state.interventionResponse === "reject" ? "Ты никого не подпустил к казану" : "Ты позволил вмешательство"} и создал новое. Не похоже ни на что. Некоторые боятся попробовать. Но те, кто рискнул — плачут от вкуса. Это революция.`,
  img: "images/scene_7_result_fusion.webp",
  choices: [{ text: "Финал", nextScene: "scene_7_end" }]
};