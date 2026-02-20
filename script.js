const editor  = document.getElementById('editor');
const preview = document.getElementById('preview');
const toast   = document.getElementById('toast');

function render() {
  const md = editor.value;
  preview.innerHTML = marked.parse(md);

  const text = md.trim();
  document.getElementById('wCount').textContent = text ? text.split(/\s+/).length : 0;
  document.getElementById('cCount').textContent = text.length;
  document.getElementById('lCount').textContent = md.split('\n').length;

  localStorage.setItem('md_content', md);
}

const saved = localStorage.getItem('md_content');
if (saved) editor.value = saved;
render();

editor.addEventListener('input', render);

document.querySelectorAll('.tb-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const insert=btn.dataset.insert;
    const wrap=btn.dataset.wrap;
    const start=editor.selectionStart;
    const end=editor.selectionEnd;
    const sel=editor.value.substring(start,end);

    let newText,cursor;

    if(wrap){
      newText=editor.value.substring(0,start)+wrap+(sel||'text')+wrap+editor.value.substring(end);
      cursor=sel?end+wrap.length*2:start+wrap.length+4;
    }else{
      newText=editor.value.substring(0,start)+insert+editor.value.substring(end);
      cursor=start+insert.length;
    }

    editor.value=newText;
    editor.focus();
    editor.setSelectionRange(cursor,cursor);
    render();
  });
});

editor.addEventListener('keydown',e=>{
  if(e.key==='Tab'){
    e.preventDefault();
    const s=editor.selectionStart;
    editor.value=editor.value.substring(0,s)+'  '+editor.value.substring(s);
    editor.selectionStart=editor.selectionEnd=s+2;
    render();
  }
});

document.getElementById('clearBtn').onclick=()=>{
  if(confirm('Clear everything?')){editor.value='';render();}
};

document.getElementById('copyBtn').onclick=()=>{
  navigator.clipboard.writeText(editor.value).then(()=>{
    toast.classList.add('show');
    setTimeout(()=>toast.classList.remove('show'),2000);
  });
};

const divider=document.getElementById('divider');
const main=document.querySelector('.main');
let dragging=false;

divider.addEventListener('mousedown',()=>dragging=true);
document.addEventListener('mouseup',()=>dragging=false);
document.addEventListener('mousemove',e=>{
  if(!dragging)return;
  const rect=main.getBoundingClientRect();
  const offset=e.clientX-rect.left;
  const total=rect.width;
  const pct=Math.min(Math.max(offset/total*100,20),80);
  const panes=document.querySelectorAll('.pane');
  panes[0].style.flex='none';
  panes[0].style.width=pct+'%';
  panes[1].style.flex='1';
});