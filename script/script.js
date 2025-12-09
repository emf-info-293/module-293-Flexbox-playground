const demo = document.getElementById("demo");
const parentForm = document.getElementById("parentControls");
const childForm = document.getElementById("childControls");
const toggleCode = document.getElementById("toggleCode");
const childCountSelect = document.getElementById("childCount");
const targetItemSelect = document.getElementById("targetItem");
const codeParentEl = document.getElementById("codeParent");
const codeChildEl = document.getElementById("codeChild");

const btnReset = document.getElementById("btnReset");
const btnRandom = document.getElementById("btnRandom");
const presetSelect = document.getElementById("presetSelect");

// helpers coloration code
const line = (prop, val, comment="") =>
`  <span class="tok-prop">${prop}</span>: <span class="tok-val">${val}</span>;${comment ? ` <span class="tok-com">/* ${comment} */</span>` : ""}`;

const block = (selector, lines) =>
`<span class="tok-sel">${selector}</span> <span class="tok-brace">{</span>
${lines.join("\n")}
<span class="tok-brace">}</span>`;

// créer les items
function renderChildren() {
  const n = Number(childCountSelect.value);
  demo.innerHTML = "";
  for (let i = 1; i <= n; i++) {
    const div = document.createElement("div");
    div.className = "item";
    div.dataset.item = i;
    div.textContent = i;
    demo.appendChild(div);
  }
  applyAll();
}

// styles parent
function applyParent() {
  const fd = parentForm.querySelector('[name="flex-direction"]').value;
  const fw = parentForm.querySelector('[name="flex-wrap"]').value;
  const jc = parentForm.querySelector('[name="justify-content"]').value;
  const ai = parentForm.querySelector('[name="align-items"]').value;
  const ac = parentForm.querySelector('[name="align-content"]').value;
  const gap = parentForm.querySelector('[name="gap"]').value;

  demo.style.flexDirection = fd;
  demo.style.flexWrap = fw;
  demo.style.justifyContent = jc;
  demo.style.alignItems = ai;
  demo.style.alignContent = ac;
  demo.style.gap = gap;

  //définition des valeurs par défaut
  const parentLines = [
    line("display", "flex"),
    line("flex-direction", fd, fd === "row" ? "défaut" : ""),
    line("flex-wrap", fw, fw === "nowrap" ? "défaut" : ""),
    line("justify-content", jc, jc === "flex-start" ? "défaut" : ""),
    line("align-items", ai, ai === "stretch" ? "défaut" : ""),
    line("align-content", ac, ac === "stretch" ? "défaut" : ""),
    line("gap", gap, gap === "0px" ? "défaut" : "")
  ];
  codeParentEl.innerHTML = block(".container", parentLines);
}

// styles enfants
function applyChildren() {
  const fg = childForm.querySelector('[name="flex-grow"]').value;
  const fs = childForm.querySelector('[name="flex-shrink"]').value;
  const fb = childForm.querySelector('[name="flex-basis"]').value;
  const order = childForm.querySelector('[name="order"]').value;
  const as = childForm.querySelector('[name="align-self"]').value;
  const targetIdx = Number(targetItemSelect.value);

  const items = demo.querySelectorAll(".item");

  // 1) Tous les items reviennent au défaut FLEXBOX
  items.forEach(it => {
    it.classList.remove("is-target");
    it.style.flex = "0 1 auto";   // ✅ défaut flexbox
    it.style.order = "0";         // ✅ défaut order
    it.style.alignSelf = "auto";  // ✅ défaut align-self
  });

  // 2) On cible un seul item
  const target = demo.querySelector(`.item[data-item="${targetIdx}"]`);
  if (target) {
    target.classList.add("is-target");

    // ✅ flex uniquement sur l'item ciblé
    target.style.flex = `${fg} ${fs} ${fb}`;

    // order + align-self uniquement sur l'item ciblé aussi
    target.style.order = order;
    target.style.alignSelf = as;
  }

  // --- code enfant ---
  const baseLines = [
    line("flex", "0 1 auto", "défaut flexbox"),
  ];

  const targetLines = [
    line("flex", `${fg} ${fs} ${fb}`, (fg==="0" && fs==="1" && fb==="auto") ? "défaut" : ""),
    line("order", order, order === "0" ? "défaut" : ""),
    line("align-self", as, as === "auto" ? "défaut" : "")
  ];

  codeChildEl.innerHTML =
block(".item", baseLines) +
"\n\n" +
block(".item.is-target", targetLines);
}

// toggle affichage code
function applyToggle() {
  document.querySelectorAll(".code")
    .forEach(pre => pre.classList.toggle("is-hidden", !toggleCode.checked));
}

// tout appliquer
function applyAll() {
  applyParent();
  applyChildren();
  applyToggle();
  markDefaultsByAttr(parentForm);
  markDefaultsByAttr(childForm);
}

// valeurs par défaut sur le bouton reset
const defaults = {
  parent: {
    "flex-direction": "row",
    "flex-wrap": "nowrap",
    "justify-content": "flex-start",
    "align-items": "stretch",
    "align-content": "stretch",
    "gap": "8px"
  },
  child: {
    "target-item": "2",
    "flex-grow": "0",
    "flex-shrink": "1",   // ✅ shrink=0 pour voir overflow en nowrap
    "flex-basis": "auto",
    "order": "0",
    "align-self": "auto"
  },
  childCount: "4"
};

function setFormValues(form, values){
  Object.entries(values).forEach(([name,val])=>{
    const el = form.querySelector(`[name="${name}"]`);
    if(el) el.value = val;
  });
}

function resetAll(){
  childCountSelect.value = defaults.childCount;
  renderChildren();
  setFormValues(parentForm, defaults.parent);
  setFormValues(childForm, defaults.child);
  applyAll();
}

function markDefaultsByAttr(form){
  form.querySelectorAll("select").forEach(sel=>{
    const opt = sel.selectedOptions[0];
    const label = sel.closest("label");
    if(!label) return;
    label.classList.toggle("is-default", opt && opt.hasAttribute("data-default"));
  });
}


function randomPick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

function randomAll(){
  const parents = {
    "flex-direction": ["row","row-reverse","column","column-reverse"],
    "flex-wrap": ["nowrap","wrap","wrap-reverse"],
    "justify-content": ["flex-start","center","flex-end","space-between","space-around","space-evenly"],
    "align-items": ["stretch","flex-start","center","flex-end","baseline"],
    "align-content": ["stretch","flex-start","center","flex-end","space-between","space-around","space-evenly"],
    "gap": ["0px","4px","8px","12px","16px"]
  };

  const childs = {
    "target-item": ["1","2","3","4","5","6"],
    "flex-grow": ["0","1","2","3"],
    "flex-shrink": ["0","1","2"],
    "flex-basis": ["auto","0","50px","100px","150px","200px","25%","50%"],
    "order": ["-2","-1","0","1","2"],
    "align-self": ["auto","stretch","flex-start","center","flex-end","baseline"]
  };

  childCountSelect.value = randomPick(["3","4","5","6"]);
  renderChildren();
  setFormValues(parentForm, Object.fromEntries(
    Object.entries(parents).map(([k,v])=>[k, randomPick(v)])
  ));
  setFormValues(childForm, Object.fromEntries(
    Object.entries(childs).map(([k,v])=>[k, randomPick(v)])
  ));
  applyAll();
}

// presets
const presets = {
  "center-row": {
    parent: { "flex-direction":"row","flex-wrap":"nowrap","justify-content":"center","align-items":"center","align-content":"stretch","gap":"8px" },
    child:  { "flex-grow":"0","flex-shrink":"0","flex-basis":"auto","order":"0","align-self":"auto","target-item":"2" },
    childCount:"4"
  },
  "space-between-wrap": {
    parent: { "flex-direction":"row","flex-wrap":"wrap","justify-content":"space-between","align-items":"stretch","align-content":"space-between","gap":"8px" },
    child:  { "flex-grow":"0","flex-shrink":"1","flex-basis":"100px","order":"0","align-self":"auto","target-item":"2" },
    childCount:"6"
  },
  "column-end": {
    parent: { "flex-direction":"column","flex-wrap":"nowrap","justify-content":"flex-end","align-items":"center","align-content":"stretch","gap":"8px" },
    child:  { "flex-grow":"0","flex-shrink":"0","flex-basis":"auto","order":"0","align-self":"auto","target-item":"2" },
    childCount:"3"
  },
  "items-stretch": {
    parent: { "flex-direction":"row","flex-wrap":"nowrap","justify-content":"flex-start","align-items":"stretch","align-content":"stretch","gap":"8px" },
    child:  { "flex-grow":"1","flex-shrink":"1","flex-basis":"0","order":"0","align-self":"auto","target-item":"2" },
    childCount:"4"
  },
  "holy-grail-ish": {
    parent: { "flex-direction":"row","flex-wrap":"nowrap","justify-content":"space-between","align-items":"stretch","align-content":"stretch","gap":"8px" },
    child:  { "flex-grow":"1","flex-shrink":"1","flex-basis":"150px","order":"0","align-self":"auto","target-item":"2" },
    childCount:"3"
  },
  "nowrap-overflow": {
    parent: { "flex-direction":"row","flex-wrap":"nowrap","justify-content":"flex-start","align-items":"stretch","align-content":"stretch","gap":"8px" },
    child:  { "flex-grow":"0","flex-shrink":"0","flex-basis":"200px","order":"0","align-self":"auto","target-item":"2" },
    childCount:"6"
  },
  "basis-demo": {
    parent: { "flex-direction":"row","flex-wrap":"nowrap","justify-content":"flex-start","align-items":"stretch","align-content":"stretch","gap":"8px" },
    child:  { "flex-grow":"0","flex-shrink":"0","flex-basis":"150px","order":"0","align-self":"auto","target-item":"2" },
    childCount:"4"
  }
};

function applyPreset(key){
  const p = presets[key];
  if(!p) return;
  childCountSelect.value = p.childCount;
  renderChildren();
  setFormValues(parentForm, p.parent);
  setFormValues(childForm, p.child);
  applyAll();
}

// listeners
parentForm.addEventListener("input", applyAll);
childForm.addEventListener("input", applyAll);
toggleCode.addEventListener("change", applyToggle);
childCountSelect.addEventListener("change", renderChildren);
targetItemSelect.addEventListener("change", applyAll);

btnReset.addEventListener("click", resetAll);
btnRandom.addEventListener("click", randomAll);
presetSelect.addEventListener("change", e=>{
  applyPreset(e.target.value);
  presetSelect.value = "";
});

// init
resetAll();
