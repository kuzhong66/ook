/* ============ 事件 / 对话系统（打字机逐字 + 音效，无语音） ============ */
/* 音效点：段落翻页 page、逐字 type、选项确认 card、离开 click */
const Story = {
  ev:null, phase:'', li:0, typing:false, _tt:null, _full:'', _done:null,

  start(key){
    this.ev = EVENTS[key];
    if(!this.ev){ MapSys.finish(); return }
    this.li = 0; this.phase = 'lines';
    const sceneSvg = (typeof SCENES !== 'undefined' && SCENES[this.ev.scene])
      ? `<svg class="scene" viewBox="0 0 60 40">${SCENES[this.ev.scene]}</svg>` : '';
    $('#screen-event').innerHTML = `
      <div class="ev-wrap">
        <div class="ev-scene">${sceneSvg}</div>
        <div class="ev-box" id="evBox">
          <div class="ev-name">${this.ev.name}</div>
          <div class="ev-text" id="evText"><span id="evSpan"></span><i class="cur"></i></div>
          <div class="ev-opts" id="evOpts"></div>
          <div class="ev-hint" id="evHint">轻触继续</div>
        </div>
      </div>`;
    UI.show('screen-event');
    $('#evBox').addEventListener('pointerdown', ()=> this.tapText());
    this.playLine();
  },

  playLine(){
    const lines = this.ev.lines;
    if(this.li >= lines.length){ this.showOpts(); return }
    S('page');
    $('#evHint').classList.add('show');
    this.type(lines[this.li++], ()=>{});
  },

  tapText(){
    if(this.phase !== 'lines') return; 
    if(this.typing){ this.finishType(); return } this.playLine();
  },


  type(text, done){
    this.typing = true; this._full = text; this._done = done;
    const sp = $('#evSpan');
    sp.textContent = '';
    let i = 0;
    clearInterval(this._tt);
    this._tt = setInterval(()=>{
      i++;
      sp.textContent = text.slice(0, i);
      if(i % 2 === 0) S('type');
      if(i >= text.length) this.finishType();
    }, 26);
  },
  finishType(){
    clearInterval(this._tt);
    $('#evSpan').textContent = this._full;
    this.typing = false;
    const d = this._done; this._done = null;
    d && d();
  },

  showOpts(){
    this.phase = 'opts';
    $('#evHint').classList.remove('show');
    const box = $('#evOpts');
    box.innerHTML = '';
    this.ev.options.forEach((o, i) => {
      const ok = !o.can || o.can(Game.state);
      const b = document.createElement('button');
      b.className = 'ev-opt' + (ok ? '' : ' off');
      b.textContent = ok ? o.label : o.label + '（金币不足）';
      b.style.animationDelay = (i*70) + 'ms';
      if(ok) onTap(b, ()=> this.choose(o));
      box.appendChild(b);
    });
  },

  choose(o){
    this.phase = 'result';
    S('card');
    $('#evOpts').innerHTML = '';
    $('#evHint').classList.remove('show');
    const res = o.run ? o.run(Game.state) : '一切如常。';
    this.type(res, ()=>{
      const b = document.createElement('button');
      b.className = 'btn primary ev-done';
      b.textContent = '离　开';
      b.addEventListener('pointerdown', ()=> this.finish());
      $('#evOpts').appendChild(b);
    });
  },

  finish(){
    S('click');
    MapSys.finish();
  }
};
