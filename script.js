/* ========== 1. ELEMENT REFERENCES ========== */
const balanceEl   = document.getElementById('balance');
const plusEl      = document.getElementById('money-plus');
const minusEl     = document.getElementById('money-minus');
const listEl      = document.getElementById('list');
const form        = document.getElementById('form');
const textInput   = document.getElementById('text');
const amountInput = document.getElementById('amount');
const categorySel = document.getElementById('category');
const dateInput   = document.getElementById('date');

const searchInput   = document.getElementById('searchInput');
const filterCatSel  = document.getElementById('filterCategory');
const filterTypeSel = document.getElementById('filterType');
const filterFrom    = document.getElementById('filterFrom');
const filterTo      = document.getElementById('filterTo');
const clearFilters  = document.getElementById('clearFilters');

const darkToggle  = document.getElementById('darkToggle');
const colorPicker = document.getElementById('colorPicker');

/* ========== 2. STATE ========== */
const defaultCats = ['Salary','Food','Rent','Shopping','Travel','Health','Other'];
let transactions  = JSON.parse(localStorage.getItem('transactions')) || [];

/* ========== 3. INIT CONTROLS ========== */
function populateCategorySelects() {
  const makeOpts = sel => {
    sel.innerHTML = defaultCats.map(c=>`<option value="${c}">${c}</option>`).join('');
  };
  makeOpts(categorySel); makeOpts(filterCatSel);
  // add “All categories” option on filter (already present)
}
populateCategorySelects();

/* ========== 4. THEME & DARK MODE ========== */
(function initTheme(){
  // primary colour
  const savedColor = localStorage.getItem('primaryColor');
  if (savedColor) {
    document.documentElement.style.setProperty('--primary', savedColor);
    colorPicker.value = savedColor;
  }
  colorPicker.addEventListener('input', e=>{
    const color = e.target.value;
    document.documentElement.style.setProperty('--primary', color);
    localStorage.setItem('primaryColor', color);
  });

  // dark mode
  const darkPref = JSON.parse(localStorage.getItem('darkMode')) || false;
  if (darkPref) { document.body.classList.add('dark'); darkToggle.checked = true; }
  darkToggle.addEventListener('change', e=>{
    document.body.classList.toggle('dark', e.target.checked);
    localStorage.setItem('darkMode', JSON.stringify(e.target.checked));
  });
})();

/* ========== 5. CORE FUNCTIONS ========== */
function addTransaction(e){
  e.preventDefault();
  const text  = textInput.value.trim();
  const amt   = +amountInput.value;
  const cat   = categorySel.value;
  const date  = dateInput.value || new Date().toISOString().slice(0,10);
  if(!text || !amt){ alert('Enter description & amount'); return; }

  const newTx = { id: Date.now(), text, amount: amt, category: cat, date };
  transactions.push(newTx);
  updateLocal();
  render();
  form.reset(); dateInput.value='';
}
form.addEventListener('submit', addTransaction);

function removeTransaction(id){
  transactions = transactions.filter(tx=>tx.id!==id);
  updateLocal(); render();
}

/* ========== 6. RENDER FUNCTIONS ========== */
function render(){
  listEl.innerHTML='';
  getFiltered(transactions).forEach(addTransactionDOM);
  updateSummary();
}

function addTransactionDOM(tx){
  const sign = tx.amount<0?'-':'+'; const cls = tx.amount<0?'minus':'plus';
  const li = document.createElement('li'); li.classList.add(cls);
  li.innerHTML = `
    <div class="info">
      <strong>${tx.text}</strong><br>
      <small>${tx.category} • ${tx.date}</small>
    </div>
    <span>${sign}₹${Math.abs(tx.amount)}</span>
    <button class="delete-btn" onclick="removeTransaction(${tx.id})">&times;</button>`;
  listEl.appendChild(li);
}

function updateSummary(){
  const amounts = transactions.map(t=>t.amount);
  const total   = amounts.reduce((a,v)=>a+v,0).toFixed(2);
  const income  = amounts.filter(v=>v>0).reduce((a,v)=>a+v,0).toFixed(2);
  const expense = Math.abs(amounts.filter(v=>v<0).reduce((a,v)=>a+v,0)).toFixed(2);
  balanceEl.textContent = `₹${total}`; plusEl.textContent = `+₹${income}`; minusEl.textContent = `-₹${expense}`;
}

/* ========== 7. FILTER & SEARCH ========== */
[searchInput,filterCatSel,filterTypeSel,filterFrom,filterTo].forEach(el=>el.addEventListener('input', render));
clearFilters.addEventListener('click', ()=>{
  searchInput.value=''; filterCatSel.value=''; filterTypeSel.value='';
  filterFrom.value=''; filterTo.value=''; render();
});

function dateInRange(dateStr, from, to){
  if(!from && !to) return true;
  if(from && dateStr<from) return false;
  if(to && dateStr>to) return false;
  return true;
}

function getFiltered(arr){
  const txt = searchInput.value.toLowerCase();
  const cat = filterCatSel.value;
  const typ = filterTypeSel.value;
  const from= filterFrom.value;
  const to  = filterTo.value;

  return arr.filter(tx=>{
    const matchTxt = tx.text.toLowerCase().includes(txt);
    const matchCat = cat ? tx.category===cat : true;
    const matchTyp = typ==='income' ? tx.amount>0
                   : typ==='expense'? tx.amount<0 : true;
    const matchDate = dateInRange(tx.date, from, to);
    return matchTxt && matchCat && matchTyp && matchDate;
  });
}

/* ========== 8. LOCAL STORAGE ========== */
function updateLocal(){ localStorage.setItem('transactions', JSON.stringify(transactions)); }

/* ========== 9. KICK‑OFF ========== */
render();
