// web_select_skill v6.20 - 优化 href 属性处理，只标记为超链接，不保留具体内容，进一步减少采集信息长度
(function(){
  // 版本号
  const version = 'v6.20';
  
  // 强制重置激活状态
  window.__WSS_BK_ACTIVATED=false;
  const oldHost=document.getElementById('wss_host');
  if(oldHost){oldHost.remove();}
  document.body.classList.remove('wss-cursor');
  
  window.__WSS_BK_ACTIVATED=true;
  
  const Selector={
    inRectByCenter(b,r){const cx=b.x+(b.width||b.w)/2,cy=b.y+(b.height||b.h)/2;const result=cx>=r.x&&cx<=r.x+(r.width||r.w)&&cy>=r.y&&cy<=r.y+(r.height||r.h);console.log('[WSS] 元素中心点:', cx, cy, '是否在区域内:', result, '区域:', r);return result},
    hasIntersect(b,r){return!(b.x+b.width<r.x||r.x+r.width<b.x||b.y+b.height<r.y||r.y+r.height<b.y)},
    pickByIntersect(i,r){return i.filter(x=>this.hasIntersect(x.bounds,r))},
    pickByCenter(i,r){return i.filter(x=>this.inRectByCenter(x.bounds,r))},
    applyLimit(i,m){return i.slice(0,m||50)},
    getAllElements(e){return Array.from(document.body.getElementsByTagName('*')).filter(el=>{for(const h of e)if(h&&(h.contains(el)||el===h))return false;const b=el.getBoundingClientRect();return b.width>0&&b.height>0}).map(el=>({el:el,bounds:this.norm(el.getBoundingClientRect())}))},
    norm(r){return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}},
    selectInArea(a,o){const all=this.getAllElements(o.excludeHosts||[]);console.log('[WSS] getAllElements返回的元素数量:', all.length);const items=all.map(x=>({...x}));console.log('[WSS] 第一个元素:', items[0]);const filtered=o.hitPolicy==='center'?this.pickByCenter(items,a):this.pickByIntersect(items,a);console.log('[WSS] 过滤后的元素数量:', filtered.length);
    
    // 智能选择 - 保留中间层的卡片元素，过滤掉最外层的容器和最内层的文本元素
    const deepFiltered = filtered.filter((item, index, self) => {
      // 检查当前元素是否是其他元素的子元素
      const isChild = self.some(otherItem => {
        return otherItem !== item && otherItem.el.contains(item.el);
      });
      
      // 检查当前元素是否有子元素
      const hasChildren = self.some(otherItem => {
        return otherItem !== item && item.el.contains(otherItem.el);
      });
      
      // 保留有子元素的元素（中间层），过滤掉没有子元素的元素（最内层）和不是任何元素子元素的元素（最外层）
      return hasChildren;
    });
    
    // 元素大小过滤 - 过滤掉大于圈选区域的容器元素
    const sizeFiltered = deepFiltered.filter(item => {
      // 计算元素的面积
      const itemArea = item.bounds.w * item.bounds.h;
      // 计算框选区域的面积
      const selectionArea = (a.width || a.w) * (a.height || a.h);
      // 过滤掉面积大于框选区域面积的元素
      return itemArea <= selectionArea;
    });
    
    console.log('[WSS] 深度过滤后的元素数量:', deepFiltered.length);
    console.log('[WSS] 大小过滤后的元素数量:', sizeFiltered.length);
    return this.applyLimit(sizeFiltered,o.maxResults||30).map(x=>this.summarize(x.el,x.bounds))},
    genSel(e){let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;if(e.className&&typeof e.className==='string'){const c=e.className.split(/\s+/).filter(x=>x&&!x.startsWith('wss-'));if(c.length)s+='.'+c.slice(0,2).join('.')}return s},
    summarize(el,b){const r=b||el.getBoundingClientRect();return{el:el,tag:el.tagName.toLowerCase(),id:el.id||undefined,className:typeof el.className==='string'?el.className:undefined,sel:this.genSel(el),text:(el.textContent||'').trim().slice(0,100),bounds:this.norm(r)}}
  };

  const Extractor={
    extract(el,o){if(!el)throw new Error('element required');const incStyles=o&&o.styles!==false;const summary=Selector.summarize(el);return{tag:summary.tag,id:summary.id,className:summary.className,sel:summary.sel,text:summary.text,bounds:summary.bounds,attrs:this.getAttrs(el),styles:incStyles?this.getStyles(el):undefined}},
    getAttrs(e){const a={};if(!e.attributes)return a;if(typeof e.attributes.length==='number')for(let i=0;i<e.attributes.length;i++){const x=e.attributes[i];if(!x.name.startsWith('on')&&!x.name.startsWith('__')&&x.name!=='style'){if(x.name==='href'){a[x.name]=true}else{a[x.name]=x.value}}}return a},
    getStyles(e){if(!window.getComputedStyle)return{};const c=window.getComputedStyle(e);const p=['display','position','width','height','margin','padding','border','backgroundColor','color','fontSize','fontFamily','textAlign'];const s={};p.forEach(x=>{const v=c[x];if(v&&v!=='initial'&&v!=='none'&&v!=='auto')s[x.replace(/([A-Z])/g,'-$1').toLowerCase()]=v});return s},
    extractMany(items,o){return items.map(x=>this.extract(x.el||x,o))}
  };

  const Exporter={
    build(m,s){return{meta:{url:location.href,title:document.title,mode:m.mode||'unknown',policy:m.policy||'intersect',ts:Date.now(),ua:navigator.userAgent,v:'5.2.0'},selection:Array.isArray(s)?s:[s],stats:{count:Array.isArray(s)?s.length:1,area:m.area}}},
    json(p,pretty){try{return JSON.stringify(p,null,pretty!==false?2:undefined)}catch(e){return JSON.stringify({error:e.message})}},
    copy(t){if(navigator.clipboard)return navigator.clipboard.writeText(t).then(()=>true).catch(()=>false);const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();try{document.execCommand('copy');document.body.removeChild(x);return Promise.resolve(true)}catch(e){document.body.removeChild(x);return Promise.resolve(false)}}
  };

  const UI={
    css:`.wss-panel{position:fixed;top:60px;right:40px;width:400px;background:#fff;color:#1f2329;z-index:2147483647;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.12);padding:20px;border:1px solid #dee0e3;font-family:'Inter','Noto Sans SC',system-ui,sans-serif;font-size:14px}.wss-close{position:absolute;top:12px;right:12px;background:#f5f6f7;border:none;color:#646a73;font-weight:600;border-radius:6px;font-size:14px;padding:6px 10px;cursor:pointer;z-index:2147483648;width:28px;height:28px;display:flex;align-items:center;justify-content:center;transition:all 0.2s}.wss-close:hover{background:#ff4b72;color:#fff}.wss-btns{margin:10px 0;display:flex;gap:8px;flex-wrap:wrap}.wss-btn{padding:8px 14px;font-size:13px;border-radius:6px;border:1px solid #dee0e3;background:#fff;color:#1f2329;font-weight:500;cursor:pointer;transition:all 0.2s}.wss-btn:hover{border-color:#1677ff;color:#1677ff}.wss-btn.active{background:#1677ff;border-color:#1677ff;color:#fff}.wss-btn.red{background:#fff2f0;border-color:#ffccc7;color:#f53f3f}.wss-btn.red:hover{background:#fff0f0}.wss-tip{font-size:13px;color:#646a73;background:#f5f6f7;padding:10px 12px;border-radius:6px;margin:8px 0}.wss-copy{margin-top:10px;padding:8px 16px;font-size:13px;background:#1677ff;color:#fff;font-weight:500;border:none;border-radius:6px;cursor:pointer;transition:all 0.2s}.wss-copy:hover{background:#4096ff}body.wss-cursor,body.wss-cursor *{cursor:crosshair!important;cursor:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line></svg>') 12 12, crosshair!important}body.wss-cursor .wss-panel,body.wss-cursor .wss-panel *{cursor:default!important}.wss-box{position:fixed;z-index:2147483646;pointer-events:none;border:2px dashed #41e5f9;background:rgba(64,191,255,0.15);border-radius:4px}.wss-dim{position:absolute;right:5px;bottom:5px;color:#0055d3;font-size:11px;font-weight:600;background:rgba(255,255,255,0.9);border-radius:4px;padding:2px 6px}.wss-ok,.wss-no,.wss-ptok{position:fixed!important;z-index:2147483649!important;border:none!important;border-radius:50%!important;width:24px!important;height:24px!important;font-size:12px!important;font-weight:700!important;cursor:pointer!important;box-shadow:0 2px 6px rgba(0,0,0,0.3)!important;display:flex!important;align-items:center!important;justify-content:center!important;color:#fff!important;pointer-events:auto!important;transition:all 0.2s!important}.wss-ok{background:#25e574!important;border:2px solid #fff!important;right:32px!important}.wss-ok:hover{transform:scale(1.05)!important}.wss-no{background:#ff4b72!important;border:2px solid #fff!important;right:64px!important}.wss-no:hover{transform:scale(1.05)!important}.wss-ptok{background:#25e574!important;border:2px solid #fff!important}.wss-ptok{position:fixed!important;z-index:2147483650!important;width:28px!important;height:28px!important;border-radius:50%!important;background:#00b578!important;color:#fff!important;border:2px solid #fff!important;font-size:14px!important;font-weight:900!important;cursor:pointer!important;box-shadow:0 2px 6px rgba(0,0,0,0.4)!important;display:flex!important;align-items:center!important;justify-content:center!important;transition:all 0.2s!important}.wss-ptok:hover{transform:scale(1.05)!important}`,
    html:function(){return'<style>'+this.css+'</style><div class="wss-panel"><button class="wss-close" id="wss_x">✕</button><h3 style="margin:0 0 10px 0;color:#1677ff;cursor:move;user-select:none;">🔍 网页采集 '+version+'</h3><div class="wss-btns"><button class="wss-btn" id="wss_pt">🖱️ 点选</button><button class="wss-btn" id="wss_ar">⬚ 框选</button><button class="wss-btn" id="wss_all">📄 全选</button><button class="wss-btn red" id="wss_cl">🗑️ 清空</button></div><div class="wss-tip" id="wss_tp">点击按钮开始采集，ESC退出</div><div class="wss-preview" id="wss_preview" style="display:none;margin-bottom:10px;padding:10px;background:#f5f6f7;border-radius:8px;"><div style="font-size:12px;color:#646a73;margin-bottom:6px;">📸 截图预览（点击放大）</div><img id="wss_thumb" style="max-width:100%;max-height:160px;border-radius:6px;cursor:zoom-in;transition:all 0.3s;"></div><div class="wss-content" id="wss_disp" style="color:#646a73;font-style:italic">等待采集... 请先选择采集模式</div><div id="wss_actions" style="display:none;margin-top:10px;"><button class="wss-btn" id="wss_push" style="background:#238636;margin-right:8px;">🚀 推送到后台</button><button class="wss-btn" id="wss_copy_img" style="background:#8957e5;">📋 复制截图</button></div><button class="wss-copy" id="wss_cp" style="display:none;margin-top:10px;">📋 复制 JSON</button></div>'},
    init:function(){const h=document.createElement('div');h.id='wss_host';document.body.appendChild(h);const s=h.attachShadow({mode:'open'});s.innerHTML=this.html();return{host:h,shadow:s}},
    show:function(s,txt,img,screenshot){const d=s.getElementById('wss_disp'),c=s.getElementById('wss_cp'),p=s.getElementById('wss_preview'),thumb=s.getElementById('wss_thumb'),actions=s.getElementById('wss_actions'),t=s.getElementById('wss_tp');if(txt){d.textContent=typeof txt==='string'?txt:JSON.stringify(txt,null,2);d.style.cssText='color:#1f2329;font-style:normal;background:#f5f6f7;padding:16px;border:1px solid #dee0e3;border-radius:8px;font-family:SF Mono,monospace;font-size:13px;line-height:1.6;min-height:100px;max-height:300px;overflow:auto;white-space:pre-wrap;word-break:break-all;';c.style.display='inline-block';actions.style.display='block';t.textContent='✅ 采集完成！点击推送保存到后台';if(screenshot){thumb.src=screenshot;p.style.display='block';window.__WSS_SCREENSHOT=screenshot}}else{d.textContent='等待采集... 请先选择采集模式';d.style.cssText='color:#646a73;font-style:italic;background:#f5f6f7;padding:16px;border:1px solid #dee0e3;border-radius:8px;font-family:SF Mono,monospace;font-size:13px;';c.style.display='none';p.style.display='none';actions.style.display='none';t.textContent='点击按钮开始采集，ESC退出'}},
    tip:function(s,m,c){const t=s.getElementById('wss_tp');t.textContent=m;t.style.color=c==='err'?'#ff4b72':c==='ok'?'#00b578':'#ff4b72';t.style.background=c==='err'?'rgba(255,75,114,0.15)':c==='ok'?'rgba(0,181,120,0.15)':'rgba(255,76,114,0.1)'},
    setBtn:function(s,m){const p=s.getElementById('wss_pt'),a=s.getElementById('wss_ar'),t=s.getElementById('wss_tp');p.classList.toggle('active',m==='point');a.classList.toggle('active',m==='area');if(m==='point'){t.textContent='🖱️ 点选模式：移动鼠标查看高亮，点击元素采集';document.body.classList.add('wss-cursor')}else if(m==='area'){t.textContent='⬚ 区域模式：拖拽鼠标画框，松开出现✓✗按钮';document.body.classList.add('wss-cursor')}else{t.textContent='点击按钮开始采集，ESC退出';document.body.classList.remove('wss-cursor')}},
    destroy:function(h){window.__WSS_BK_ACTIVATED=false;document.body.classList.remove('wss-cursor');h.parentNode.removeChild(h)}
  };

  const app=UI.init();if(!app)return;
  const host=app.host,shadow=app.shadow;
  let mode=null,drag=false,start=null,box=null,okb=null,nob=null,ptb=null,hl=null,content='',areaOk=null,areaNo=null;
  
  // 悬浮窗拖动功能
  let isDragging = false;
  let dragStartX, dragStartY, dragStartLeft, dragStartTop;
  
  const titleBar = shadow.querySelector('h3');
  if (titleBar) {
    titleBar.addEventListener('mousedown', function(e) {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      
      const panel = shadow.querySelector('.wss-panel');
      if (panel) {
        const rect = panel.getBoundingClientRect();
        dragStartLeft = rect.left;
        dragStartTop = rect.top;
      }
      
      e.preventDefault();
    });
  }
  
  document.addEventListener('mousemove', function(e) {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;
    
    const panel = shadow.querySelector('.wss-panel');
    if (panel) {
      panel.style.left = (dragStartLeft + deltaX) + 'px';
      panel.style.top = (dragStartTop + deltaY) + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }
  });
  
  document.addEventListener('mouseup', function(e) {
    isDragging = false;
  });

  const clean=function(){
    if(box){box.remove();box=null}
    if(okb){okb.remove();okb=null}
    if(nob){nob.remove();nob=null}
    if(ptb){ptb.remove();ptb=null}
    if(hl){hl.style.outline='';hl=null}
    if(wssSelectionBox){wssSelectionBox.remove();wssSelectionBox=null}
    if(wssConfirmBtn&&wssConfirmBtn.parentNode)wssConfirmBtn.parentNode.removeChild(wssConfirmBtn);
    if(wssCancelBtn&&wssCancelBtn.parentNode)wssCancelBtn.parentNode.removeChild(wssCancelBtn);
    wssConfirmBtn=null;
    wssCancelBtn=null;
    wssIsSelecting=false;
    wssStartX=0;
    wssStartY=0;
    // 清理高亮显示的元素
    wssHighlightedElements.forEach(function(el){el.style.outline=''});
    wssHighlightedElements=[];
    document.querySelectorAll('.wss-ptok').forEach(b=>b.remove());
    document.querySelectorAll('[style*="z-index:2147483638"]').forEach(el=>el.remove());
    document.querySelectorAll('.wss-ok, .wss-no, .wss-box, .wss-area-box, .wss-confirm-btn, .wss-cancel-btn').forEach(el=>el.remove());
    if(areaOk){areaOk.remove();areaOk=null}
    if(areaNo){areaNo.remove();areaNo=null}
    drag=false
  };
  const setMode=function(m){console.log('[WSS] setMode开始, m:',m,'当前mode:',mode);if(mode===m){console.log('[WSS] 模式相同，取消选择');mode=null;UI.setBtn(shadow,null);UI.tip(shadow,'点击按钮开始采集，ESC退出');clean()}else{console.log('[WSS] 设置新模式:',m);mode=m;console.log('[WSS] mode已设为:',mode);UI.setBtn(shadow,m);UI.tip(shadow,m==='point'?'🖱️ 点选模式已激活':'⬚ 区域模式已激活','ok');clean()}console.log('[WSS] setMode结束, 最终mode:',mode);};

  // 按钮事件绑定
  const btnPt=shadow.getElementById('wss_pt');
  const btnAr=shadow.getElementById('wss_ar');
  const btnAll=shadow.getElementById('wss_all');
  const btnCl=shadow.getElementById('wss_cl');
  
  btnPt.onclick=function(e){e.stopPropagation();e.preventDefault();console.log('[WSS] 点选按钮点击');setMode('point');};
  btnAr.onclick=function(e){e.stopPropagation();e.preventDefault();console.log('[WSS] 框选按钮点击');setMode('area');};
  btnAll.onclick=function(e){e.stopPropagation();e.preventDefault();console.log('[WSS] 全选按钮点击');doSelectAll();};
  btnCl.onclick=function(e){e.stopPropagation();e.preventDefault();console.log('[WSS] 清空按钮点击');doClear();};
  shadow.getElementById('wss_x').onclick=function(){doDestroy()};
  shadow.getElementById('wss_all').onclick=function(){console.log('[WSS] SELECT ALL');clean();mode='selectAll';UI.setBtn(shadow,null);UI.tip(shadow,'📄 正在全选页面元素...','ok');const all=Selector.getAllElements([host]),sel=Selector.applyLimit(all.map(x=>({...Selector.summarize(x.el,x.bounds),_el:x.el})),100);console.log('[WSS] selected all',sel.length);if(sel.length>0){sel.forEach(function(item){const el=item._el,b=el.getBoundingClientRect(),hl=document.createElement('div');hl.style.cssText='position:fixed!important;z-index:2147483638!important;pointer-events:none!important;border:3px solid #7fffca!important;box-shadow:0 0 10px #7fffca!important;left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px!important';document.body.appendChild(hl);item._hl=hl})}const by=Math.min(window.innerHeight-50,window.innerHeight-50),ox=window.innerWidth-60,nx=window.innerWidth-100;areaOk=document.createElement('button');areaOk.textContent='✓';areaOk.className='wss-ok';areaOk.style.cssText='position:fixed!important;z-index:2147483661!important;width:36px!important;height:36px!important;border-radius:50%!important;background:#25e574!important;color:#fff!important;border:3px solid #fff!important;font-size:20px!important;font-weight:900!important;cursor:pointer!important;box-shadow:0 4px 15px rgba(0,0,0,0.5)!important;left:'+ox+'px!important;top:'+by+'px!important;';areaOk.onclick=function(ev){ev.stopPropagation();ev.preventDefault();UI.tip(shadow,'📸 正在截图...','ok');Screenshot.capture(document.body).then(function(screenshot){console.log('[WSS] full page screenshot captured');if(sel.length===0){UI.tip(shadow,'⚠️ 未采集到元素','err');return}const data=sel.map(function(i){return Extractor.extract(i._el,{styles:true})});const payload=Exporter.build({mode:'selectAll'},data);content=Exporter.json(payload);UI.show(shadow,content,null,screenshot);UI.tip(shadow,'✅ 全选采集完成！共'+sel.length+'个元素','ok');mode=null;UI.setBtn(shadow,null);sel.forEach(function(i){if(i._hl)i._hl.remove()});if(areaOk)areaOk.remove();if(areaNo)areaNo.remove();areaOk=areaNo=null}).catch(function(e){UI.tip(shadow,'❌ 截图失败: '+e.message,'err')})};areaNo=document.createElement('button');areaNo.textContent='✗';areaNo.className='wss-no';areaNo.style.cssText='position:fixed!important;z-index:2147483661!important;width:36px!important;height:36px!important;border-radius:50%!important;background:#ff4b72!important;color:#fff!important;border:3px solid #fff!important;font-size:20px!important;font-weight:900!important;cursor:pointer!important;box-shadow:0 4px 15px rgba(0,0,0,0.5)!important;left:'+nx+'px!important;top:'+by+'px!important;';areaNo.onclick=function(ev){ev.stopPropagation();ev.preventDefault();sel.forEach(function(i){if(i._hl)i._hl.remove()});if(areaOk)areaOk.remove();if(areaNo)areaNo.remove();areaOk=areaNo=null;clean();UI.tip(shadow,'❌ 已取消','err');mode=null;UI.setBtn(shadow,null)};document.body.appendChild(areaOk);document.body.appendChild(areaNo)};
  function doClear(){UI.show(shadow,null,null);UI.tip(shadow,'🗑️ 已清空','ok');clean();mode=null;UI.setBtn(shadow,null)}
  function doDestroy(){clean();UI.destroy(host)}
  shadow.getElementById('wss_cp').onclick=function(){const self=this;Exporter.copy(content).then(function(r){self.textContent=r?'✅ 已复制':'❌ 失败';setTimeout(function(){self.textContent='📋 复制 JSON'},1200)})};

  // 重新实现框选模式 - 完全按照用户要求的交互流程
  let wssSelectionBox = null;
  let wssStartX, wssStartY;
  let wssIsSelecting = false;
  let wssHighlightedElements = [];
  let wssConfirmBtn = null;
  let wssCancelBtn = null;

  // 框选模式 - 鼠标按下
  document.addEventListener('mousedown', function(e) {
    // 只在框选模式下处理
    if (mode !== 'area') return;
    // 只处理左键点击
    if (e.button !== 0) return;
    // 不处理面板内的点击
    if (host.contains(e.target)) return;
    // 不处理确认和取消按钮的点击
    if (e.target === wssConfirmBtn || e.target === wssCancelBtn) return;
    
    console.log('[WSS] 框选模式 - 鼠标按下:', e.clientX, e.clientY);
    console.log('[WSS] 点击的元素:', e.target);
    
    // 清理之前的元素
    clean();
    
    // 开始选择
    wssIsSelecting = true;
    wssStartX = e.clientX;
    wssStartY = e.clientY;
    
    // 创建选择框
    wssSelectionBox = document.createElement('div');
    wssSelectionBox.style.cssText = `
      position: fixed;
      left: ${wssStartX}px;
      top: ${wssStartY}px;
      width: 0px;
      height: 0px;
      z-index: 2147483647;
      pointer-events: none;
      border: 2px dashed #41e5f9;
      background: rgba(64, 191, 255, 0.15);
      border-radius: 4px;
    `;
    document.body.appendChild(wssSelectionBox);
    console.log('[WSS] 框选模式 - 创建选择框');
    
    // 阻止默认行为，防止出现禁止图标
    e.preventDefault();
  });

  // 框选模式 - 鼠标移动
  document.addEventListener('mousemove', function(e) {
    if (!wssIsSelecting || !wssSelectionBox) return;
    
    const x = Math.min(wssStartX, e.clientX);
    const y = Math.min(wssStartY, e.clientY);
    const width = Math.abs(wssStartX - e.clientX);
    const height = Math.abs(wssStartY - e.clientY);
    
    wssSelectionBox.style.left = x + 'px';
    wssSelectionBox.style.top = y + 'px';
    wssSelectionBox.style.width = width + 'px';
    wssSelectionBox.style.height = height + 'px';
  });

  // 框选模式 - 鼠标松开
  document.addEventListener('mouseup', function(e) {
    if (mode !== 'area' || !wssIsSelecting || !wssSelectionBox) return;
    
    console.log('[WSS] 框选模式 - 鼠标松开');
    wssIsSelecting = false;
    
    const rect = wssSelectionBox.getBoundingClientRect();
    console.log('[WSS] 框选区域:', rect.width, 'x', rect.height);
    
    if (rect.width < 10 || rect.height < 10) {
      clean();
      UI.tip(shadow, '⚠️ 区域太小，请重新拖拽', 'err');
      return;
    }
    
    // 选择区域内的元素（按照中心点规则）
    console.log('[WSS] 框选区域:', rect);
    const selectedElements = Selector.selectInArea(
      { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
      { excludeHosts: [host], maxResults: 50, hitPolicy: 'center' }
    );
    
    console.log('[WSS] 选中的元素数量:', selectedElements.length);
    console.log('[WSS] 选中的元素:', selectedElements);
    
    // 高亮显示选中的元素 - 使用el属性
    wssHighlightedElements = [];
    selectedElements.forEach(function(item, index) {
      console.log('[WSS] 元素', index, ':', item);
      if (item && item.el) {
        console.log('[WSS] 元素', index, '有el属性:', item.el);
        item.el.style.outline = '3px solid #7fffca';
        wssHighlightedElements.push(item.el);
      }
    });
    
    console.log('[WSS] 高亮的元素数量:', wssHighlightedElements.length);
    
    // 创建确认按钮 - 放在区域右下角
    wssConfirmBtn = document.createElement('button');
    wssConfirmBtn.textContent = '✓';
    wssConfirmBtn.style.cssText = `
      position: fixed;
      z-index: 2147483648;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #25e574;
      color: #fff;
      border: 3px solid #fff;
      font-size: 18px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      left: ${rect.right - 46}px;
      top: ${rect.bottom - 46}px;
    `;
    
    wssConfirmBtn.onclick = function() {
      console.log('[WSS] 框选模式 - 确认按钮点击');
      
      if (selectedElements.length === 0) {
        UI.tip(shadow, '⚠️ 未采集到元素', 'err');
        clean();
        return;
      }
      
      // 提取元素信息 - 使用el属性
      const elementsToExtract = selectedElements.filter(function(item) {
        return item && item.el;
      }).map(function(item) {
        return item.el;
      });
      
      console.log('[WSS] 要提取的元素数量:', elementsToExtract.length);
      console.log('[WSS] 要提取的元素:', elementsToExtract);
      
      if (elementsToExtract.length === 0) {
        UI.tip(shadow, '⚠️ 未采集到有效元素', 'err');
        clean();
        return;
      }
      
      const extractedData = Extractor.extractMany(elementsToExtract, { styles: true });
      const payload = Exporter.build({ mode: 'area', area: Selector.norm(rect) }, extractedData);
      content = Exporter.json(payload);
      
      // 截图区域
      Screenshot.captureRegion(rect).then(function(screenshot) {
        console.log('[WSS] 框选截图完成');
        UI.show(shadow, content, null, screenshot);
        UI.tip(shadow, '✅ 区域采集完成！共' + selectedElements.length + '个元素', 'ok');
        mode = null;
        UI.setBtn(shadow, null);
        clean();
      }).catch(function(err) {
        console.error('[WSS] 截图失败:', err.message);
        UI.show(shadow, content, null, null);
        UI.tip(shadow, '✅ 区域采集完成（截图失败）', 'ok');
        mode = null;
        UI.setBtn(shadow, null);
        clean();
      });
    };
    
    // 创建取消按钮 - 放在区域右下角
    wssCancelBtn = document.createElement('button');
    wssCancelBtn.textContent = '✗';
    wssCancelBtn.style.cssText = `
      position: fixed;
      z-index: 2147483648;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #ff4b72;
      color: #fff;
      border: 3px solid #fff;
      font-size: 18px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      left: ${rect.right - 92}px;
      top: ${rect.bottom - 46}px;
    `;
    
    wssCancelBtn.onclick = function() {
      // 清理高亮
      wssHighlightedElements.forEach(function(el) {
        el.style.outline = '';
      });
      wssHighlightedElements = [];
      
      // 清理按钮和选择框
      if (wssConfirmBtn && wssConfirmBtn.parentNode) wssConfirmBtn.parentNode.removeChild(wssConfirmBtn);
      if (wssCancelBtn && wssCancelBtn.parentNode) wssCancelBtn.parentNode.removeChild(wssCancelBtn);
      if (wssSelectionBox && wssSelectionBox.parentNode) wssSelectionBox.parentNode.removeChild(wssSelectionBox);
      
      wssConfirmBtn = null;
      wssCancelBtn = null;
      wssSelectionBox = null;
      
      // 保持框选模式，允许重新框选
      UI.tip(shadow, '🔄 请重新框选区域', 'ok');
    };
    
    document.body.appendChild(wssConfirmBtn);
    document.body.appendChild(wssCancelBtn);
  });

  // 移除 mouseover 和 mouseout 事件监听器，避免多个元素被高亮
  // 只在点击元素时高亮该元素

  document.addEventListener('click',function(e){if(mode!=='point')return;if(host.contains(e.target))return;
  // 如果点击的是确认按钮，跳过（按钮点击由按钮自己的onclick处理）
  if(e.target.tagName==='BUTTON'&&e.target.textContent==='✓'&&(e.target.style.zIndex==='2147483650'||e.target.style.zIndex==='2147483650px'||e.target.classList.contains('wss-ptok'))){console.log('[WSS] 点击的是确认按钮，跳过');return}
  e.preventDefault();e.stopPropagation();const el=e.target;if(!el||el.nodeType!==1)return;console.log('[WSS] 点选:',el.tagName);
  if(ptb&&ptb.parentNode){ptb.remove();ptb=null}
  if(hl){hl.style.outline='';hl=null}
  hl=el;el.style.outline='3px solid #7fffca';el.style.outlineOffset='-3px';
  let b=el.getBoundingClientRect();
  console.log('[WSS] 原始位置:',b.left,b.top,b.right,b.bottom,'尺寸:',b.width,b.height);
  if(b.width===0||b.height===0){console.log('[WSS] 使用offset位置');b={left:el.offsetLeft,top:el.offsetTop,right:el.offsetLeft+el.offsetWidth,bottom:el.offsetTop+el.offsetHeight,width:el.offsetWidth,height:el.offsetHeight}}
  let btnLeft=b.right-42;let btnTop=b.bottom-42;
  if(btnLeft<10)btnLeft=Math.max(10,e.clientX-18);
  if(btnTop<10)btnTop=Math.max(10,e.clientY-18);
  console.log('[WSS] 按钮位置:',btnLeft,btnTop);
  const btn=document.createElement('button');btn.textContent='✓';
  btn.className='wss-ptok';
  btn.style.cssText='position:fixed;z-index:2147483650;width:36px;height:36px;border-radius:50%;background:#25e574;color:#fff;border:3px solid #fff;font-size:18px;font-weight:700;left:'+btnLeft+'px;top:'+btnTop+'px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.3);';
  // 使用闭包保存目标元素
  (function(targetEl, buttonEl){btn.onclick=function(ev){console.log('[WSS] 勾点击');ev.stopPropagation();ev.preventDefault();try{if(!targetEl){console.log('[WSS] 无目标元素');return}UI.tip(shadow,'📸 正在截图...','ok');Screenshot.capture(targetEl).then(function(screenshot){console.log('[WSS] 点选截图完成');var data=Extractor.extract(targetEl,{styles:true});console.log('[WSS] 提取成功:',data.tag);var payload=Exporter.build({mode:'point'},data);content=Exporter.json(payload);UI.show(shadow,content,null,screenshot);UI.tip(shadow,'✅ 点选完成','ok');targetEl.style.outline='';if(buttonEl.parentNode){buttonEl.parentNode.removeChild(buttonEl);}ptb=null;hl=null;mode=null;UI.setBtn(shadow,null);}).catch(function(err){console.error('[WSS] 截图失败:',err.message);var data=Extractor.extract(targetEl,{styles:true});console.log('[WSS] 提取成功:',data.tag);var payload=Exporter.build({mode:'point'},data);content=Exporter.json(payload);UI.show(shadow,content,null,null);UI.tip(shadow,'✅ 点选完成（截图失败）','ok');targetEl.style.outline='';if(buttonEl.parentNode){buttonEl.parentNode.removeChild(buttonEl);}ptb=null;hl=null;mode=null;UI.setBtn(shadow,null);});}catch(err){console.error('[WSS] 错误:',err.message)}};})(el, btn);
  document.body.appendChild(btn);ptb=btn;
},true);

  // 截图双击放大功能 - 弹窗模式（支持滚轮缩放）
  const thumb=shadow.getElementById('wss_thumb');
  thumb.style.cursor='zoom-in';
  thumb.ondblclick=function(){const popup=document.createElement('div');popup.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);z-index:2147483647;display:flex;align-items:center;justify-content:center;cursor:zoom-in;';const img=document.createElement('img');img.src=window.__WSS_SCREENSHOT||this.src;img.style.cssText='max-width:90%;max-height:90%;object-fit:contain;transform-origin: center center;transition: transform 0.2s ease;';let scale=1;popup.appendChild(img);document.body.appendChild(popup);popup.onclick=function(e){if(e.target===popup){this.remove();}};popup.onwheel=function(e){e.preventDefault();e.stopPropagation();const delta=e.deltaY>0?-0.1:0.1;scale=Math.max(0.1,Math.min(5,scale+delta));img.style.transform=`scale(${scale})`;};}; // 点击弹窗背景关闭，滚轮缩放图片

  // 推送功能
  const Pusher={SERVER_URL:'http://localhost:3000',push:function(data,screenshot){return fetch(this.SERVER_URL+'/api/collect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({meta:data.meta,selection:data.selection,screenshot:screenshot,timestamp:Date.now()})}).then(r=>r.json())}};
  shadow.getElementById('wss_push').onclick=function(){const self=this;if(!content){UI.tip(shadow,'⚠️ 没有数据可推送','err');return}const payload=JSON.parse(content);self.textContent='🚀 推送中...';Pusher.push(payload,window.__WSS_SCREENSHOT).then(r=>{if(r.success){self.textContent='✅ 推送成功';UI.tip(shadow,'✅ 已保存到后台','ok')}else{self.textContent='❌ 推送失败';UI.tip(shadow,'❌ 推送失败: '+r.error,'err')}}).catch(e=>{self.textContent='❌ 推送失败';UI.tip(shadow,'❌ 网络错误: '+e.message,'err')})};
  
  // 复制截图功能
  shadow.getElementById('wss_copy_img').onclick=function(){if(!window.__WSS_SCREENSHOT){UI.tip(shadow,'⚠️ 没有截图','err');return}const btn=this;fetch(window.__WSS_SCREENSHOT).then(r=>r.blob()).then(blob=>navigator.clipboard.write([new ClipboardItem({'image/png':blob})]).then(()=>{btn.textContent='✅ 已复制';UI.tip(shadow,'✅ 截图已复制','ok');setTimeout(()=>btn.textContent='📋 复制截图',1500)}).catch(()=>UI.tip(shadow,'❌ 复制失败','err')))};

  // 截图工具
  const Screenshot={loadHtml2Canvas(){return new Promise((resolve,reject)=>{if(window.html2canvas){resolve(window.html2canvas);return}const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';s.onload=()=>resolve(window.html2canvas);s.onerror=reject;document.head.appendChild(s)})},capture(el){// 隐藏勾叉图标
      const buttons=document.querySelectorAll('.wss-ptok, .wss-ok, .wss-no, .wss-confirm-btn, .wss-cancel-btn');
      const originalStyles=[];
      buttons.forEach(btn=>{originalStyles.push(btn.style.display);btn.style.display='none';});
      
      return this.loadHtml2Canvas().then(h2c=>h2c(el,{scale:1.0,useCORS:true,allowTaint:true,backgroundColor:null})).then(canvas=>{
        // 恢复勾叉图标
        buttons.forEach((btn,i)=>{btn.style.display=originalStyles[i];});
        return canvas.toDataURL('image/png');
      }).catch(err=>{
        // 恢复勾叉图标
        buttons.forEach((btn,i)=>{btn.style.display=originalStyles[i];});
        throw err;
      });
    },captureRegion(rect){// 隐藏勾叉图标
      const buttons=document.querySelectorAll('.wss-ptok, .wss-ok, .wss-no, .wss-confirm-btn, .wss-cancel-btn');
      const originalStyles=[];
      buttons.forEach(btn=>{originalStyles.push(btn.style.display);btn.style.display='none';});
      
      return this.loadHtml2Canvas().then(h2c=>h2c(document.body,{scale:0.8,useCORS:true,allowTaint:true,x:rect.x,y:rect.y,width:rect.width,height:rect.height})).then(canvas=>{
        // 恢复勾叉图标
        buttons.forEach((btn,i)=>{btn.style.display=originalStyles[i];});
        return canvas.toDataURL('image/png');
      }).catch(err=>{
        // 恢复勾叉图标
        buttons.forEach((btn,i)=>{btn.style.display=originalStyles[i];});
        throw err;
      });
    }};
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&(mode==='area'||mode==='point'||mode==='selectAll')){clean();mode=null;UI.setBtn(shadow,null);UI.show(shadow,null,null);UI.tip(shadow,'已退出采集模式')}});
  window.addEventListener('beforeunload',clean);
  console.log('[WSS] ' + version + ' 初始化完成');
  console.log('[WSS] 当前版本: ' + version);
  console.log('[WSS] 功能: 点选模式、框选模式、全选模式、悬浮窗拖动');
  console.log('[WSS] 提示: 按ESC退出采集模式');
  console.log('[WSS] 提示: 双击截图查看大图');
  console.log('[WSS] 提示: 拖拽悬浮窗标题栏可以移动位置');
})();
