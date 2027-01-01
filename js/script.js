
// Версия файлов: меняем при каждом обновлении, чтобы браузер не брал старые сцены
const VERSION = "13";

const scenes = {};
let state = {};

function resetState() {
  state = {};
}

// Текст и название сцены могут быть функцией: тогда они зависят от state
function resolve(value) {
  return typeof value === "function" ? value() : value;
}

function loadScenes(sceneIds, onComplete) {
  let loaded = 0;
  sceneIds.forEach(id => {
    const script = document.createElement("script");
    script.src = `scenes/${id}.js?v=${VERSION}`;
    const done = () => {
      loaded++;
      if (loaded === sceneIds.length && onComplete) onComplete();
    };
    script.onload = done;
    script.onerror = done;
    document.body.appendChild(script);
  });
}

function renderScene(sceneId) {

  const scene = scenes[sceneId];
  if (!scene) { alert("Сцена не загрузилась. Обнови страницу."); return; }
  document.querySelector("details").open = false;
  document.getElementById("bag").innerText = inventory();
  try { localStorage.setItem("plovgen13", JSON.stringify({sceneId,state})); } catch {}


  document.getElementById("scene-title").innerText = resolve(scene.name);
  document.getElementById("scene-text").innerHTML = resolve(scene.text);
  const imageDiv = document.getElementById("scene-image");
  imageDiv.className = "";
  imageDiv.innerHTML = scene.img ? `<img src="${scene.img}" alt="" onerror="this.parentNode.className='no-image'">` : "";

  if (!scene.img) imageDiv.className = "no-image";
  const choicesDiv = document.getElementById("scene-choices");
  choicesDiv.innerHTML = "";

  // Варианты с невыполненным условием не показываем
  const available = scene.choices.filter(choice => !choice.condition || choice.condition());

  available.forEach(choice => {
    const btn = document.createElement("button");
    btn.innerText = choice.text;
    btn.onclick = () => {
      if (choice.setFlags) Object.assign(state, choice.setFlags);
      if (choice.effect) choice.effect();
      if (choice.nextScene) renderScene(choice.nextScene);
    };
    choicesDiv.appendChild(btn);
  });

  // На телефоне страница прокручивается: новую сцену показываем с начала
  window.scrollTo(0, 0);
}

window.onload = () => {
        loadScenes([
    "road",
    "scene_0_1",
    "scene_0_2",
    "scene_0_3",
    "scene_0_4",
    "scene_1_basement",
    "scene_1_exit",
    "scene_1_exit_locked",
    "scene_1_exit_ready",
    "scene_1_radio",
    "scene_1_start",
    "scene_2_bunker",
    "scene_2_bunker_roll",
    "scene_2_bunker_shield",
    "scene_2_bunker_still",
    "scene_2_dome",
    "scene_2_exit",
    "scene_2_exit_locked",
    "scene_2_stall",
    "scene_2_stall_give_barberry",
    "scene_2_stall_give_name",
    "scene_2_stall_leave",
    "scene_2_start",
    "scene_3_attack",
    "scene_3_exit",
    "scene_3_help",
    "scene_3_lie",
    "scene_3_start",
    "scene_3_truth",
    "scene_4_result",
    "scene_4_start",
    "scene_4_test_1",
    "scene_4_test_1_fail",
    "scene_4_test_2",
    "scene_4_test_2_fail",
    "scene_4_test_3",
    "scene_5_exit",
    "scene_5_mask",
    "scene_5_mask_result",
    "scene_5_mirror",
    "scene_5_mirror_result",
    "scene_5_oldwoman",
    "scene_5_oldwoman_cooking",
    "scene_5_oldwoman_love",
    "scene_5_oldwoman_mentor",
    "scene_5_start",
    "scene_6_ingredient_barberry",
    "scene_6_ingredient_garlic",
    "scene_6_ingredient_memory",
    "scene_6_ingredient_zirvak",
    "scene_6_mind_false",
    "scene_6_mind_plain",
    "scene_6_mind_third",
    "scene_6_result",
    "scene_6_start",
    "scene_6_step1",
    "scene_6_step2",
    "scene_6_step3",
    "scene_6_tool_pan",
    "scene_6_tool_pot",
    "scene_7_choice_recipe",
    "scene_7_end",
    "scene_7_final",
    "scene_7_intervention",
    "scene_7_start",
    "scene_7_result_classic",
    "scene_7_result_fusion",
    "scene_7_result_legend",
    "scene_7_result_tension",
    "scene_7_result_unity"
  ], resumeGame);
};

/* === Память игры === */

function addBarberry() {
  state.barberry = (state.barberry || 0) + 1;
}

function spendBarberry() {
  state.barberry = Math.max(0, (state.barberry || 0) - 1);
}

// Ящик «Барбарис HQ» в переходе можно забрать только один раз
function lootBunker() {
  if (!state.bunkerLooted) addBarberry();
  state.bunkerLooted = true;
}

/* === Самарканд: испытания Зирвакуса === */

function missTrial(answer) {
  state.trialMisses = [...(state.trialMisses || []), answer];
}

function triedInTrial(answer) {
  return (state.trialMisses || []).includes(answer);
}

function trialWarning() {
  return state.trialMisses && state.trialMisses.length >= 2
    ? "<br><br><i>— Всё, терпение моё выкипело. За такое специю дают выдохшуюся.</i>"
    : "<br><br><i>— Ещё один промах, и специю получишь выдохшуюся.</i>";
}

// Два промаха портят специю, но ответ «Отдать другу» прощает один из них
function spiceIsStale() {
  const forgiven = state.zMoralChoice === "altruism" ? 1 : 0;
  return (state.trialMisses || []).length - forgiven >= 2;
}

/* === Бухара: какой будет Золотая Сковорода === */

function determinePath6() {
  if (state.symbolTool === "pan" && state.symbolMind === "false_flavor") {
    state.path6 = "master";
  } else if (state.symbolTool === "pot" && state.symbolMind === "honest_plain" && state.gift !== "fake_garlic") {
    state.path6 = "honest";
  } else {
    state.path6 = "seeker";
  }
  renderScene("scene_6_result");
}

/* === Хива: финал === */

// Вместе с наставником или первой победой забывается и рецепт
function recipeForgotten() {
  return state.lostMemory === "mentor" || state.lostMemory === "cooking";
}

function canCookClassic() {
  return Boolean(state.hasZirvak) && (!recipeForgotten() || state.path6 === "honest");
}

function determineScene7Outcome() {
  if (state.recipeStyle === "refuse") {
    renderScene("scene_7_result_legend");
  } else if (state.interventionResponse === "unite") {
    renderScene("scene_7_result_unity");
  } else if (state.recipeStyle === "new") {
    renderScene("scene_7_result_fusion");
  } else if (state.interventionResponse === "accept") {
    renderScene("scene_7_result_tension");
  } else {
    renderScene("scene_7_result_classic");
  }
}

function resumeGame(){
  document.getElementById("restart").onclick=()=>{
    if(confirm("Начать заново? Текущее сохранение будет заменено.")){
      resetState(); renderScene("scene_0_1");
    }
  };
  let saved;
  try { saved=JSON.parse(localStorage.getItem("plovgen13")); } catch {}
  if(saved && scenes[saved.sceneId] && saved.state){
    state=saved.state;
    renderScene(saved.sceneId);
  } else renderScene("scene_0_1");
}
function inventory(){
  const items = [
    state.barberry && "Барбарис × "+state.barberry, state.caps && "Крышки × "+state.caps,
    state.hasShield && "Крышка-щит", state.hasOnion && "Луковица Памяти",
    state.hasCumin && "Тмин", state.samsa && "Самса", state.lagman && "Навык · лагман",
    state.hasZirvak && "Специя Зирвака", state.hasZirvak===false && "Выдохшаяся специя",
    state.hasGarlic && "Чеснок Забвения",state.hasFakeGarlic && "Поддельный чеснок",
    state.hasMemoryGift && "Дар Памяти",state.path6 && "Золотая Сковорода",
    state.kabuli && "Рецепт · кабули-палау"
  ].filter(Boolean);
  return items.join("\n") || "Пока пусто";
}
