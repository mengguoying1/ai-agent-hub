(() => {
  const tag = document.currentScript;
  const id = tag.dataset.ga;
  if (location.hostname !== tag.dataset.site || document.getElementById('visit-choice')) return;
  const cn = tag.dataset.site === 'www.mrmever.top';
  const key = 'visit-choice-v1';
  const block = 'ga-disable-' + id;
  const wrapper = document.createElement('div');
  wrapper.id = 'visit-choice';
  wrapper.innerHTML = '<button type="button" id="visit-settings"></button><aside hidden><span></span> <a></a><div><button type="button"></button> <button type="button"></button></div></aside>';
  const [settings,no,yes] = wrapper.querySelectorAll('button');
  const panel = wrapper.querySelector('aside'), link=wrapper.querySelector('a');
  settings.textContent = cn?'Google 统计设置':'Analytics settings';
  panel.querySelector('span').textContent=cn?'允许 Google Analytics 使用 Cookie 统计访问量和来源吗？':'Allow Google Analytics cookies to measure visits and traffic sources?';
  link.href=cn?'/privacy-policy/#visit-policy':'/privacy.html#visit-policy';
  link.textContent=cn?'了解详情':'Details';
  no.textContent=cn?'拒绝':'Decline';
  yes.textContent=cn?'允许':'Allow';
  const style=document.createElement('style');
  style.textContent='#visit-choice{display:block;text-align:center;padding:8px;font:14px/1.6 system-ui,sans-serif}#visit-choice aside{position:fixed;bottom:12px;right:12px;z-index:99999;width:min(360px,calc(100vw - 24px));box-sizing:border-box;border:1px solid #cbd5e1;background:white;color:#162137;padding:16px;text-align:left;border-radius:14px;box-shadow:0 8px 32px #13254430}#visit-choice aside[hidden]{display:none}#visit-choice a{color:#1747a5;text-decoration:underline}#visit-choice aside div{text-align:right;margin-top:12px}#visit-choice button{font:inherit;cursor:pointer;color:#192c48;background:#f2f6ff;border:1px solid #c6d4ea;padding:6px 16px;border-radius:9px;margin:0 3px} @media print{#visit-choice{display:none}}';
  document.head.append(style);
  document.body.append(wrapper);
  let loaded=false;
  function start(){
    if(location.search || location.hash)return;
    window[block]=false;
    if(loaded)return;
    loaded=true;
    const send=function(){window.dataLayer.push(arguments)};
    window.dataLayer=window.dataLayer||[];
    let ref='';
    try{ref=new URL(document.referrer).origin+'/'}catch{}
    send('js',new Date());
    send('set',{page_referrer:ref,page_location:location.origin+location.pathname});
    send('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:location.hostname});
    const script=document.createElement('script');
    script.async=true;
    script.referrerPolicy='origin';
    script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
  }
  function change(allow){
    panel.hidden=true;
    try{localStorage.setItem(key,allow?'yes':'no')}catch{}
    if(allow)return start();
    window[block]=true;
    for(const name of ['_ga','_ga_'+id.slice(2)])document.cookie=name+'=;path=/;Max-Age=0;domain='+location.hostname;
  }
  settings.onclick=()=>{panel.hidden=false;no.focus()};
  yes.onclick=()=>change(true);
  no.onclick=()=>change(false);
  let pref;
  try{pref=localStorage.getItem(key)}catch{}
  if(pref==='yes')start();
  else if(pref!=='no')panel.hidden=false;
  window.addEventListener('storage',e=>{if((e.key===null||e.key===key)&&e.newValue!=='yes')window[block]=true});
  for(const ev of ['pageshow','hashchange','popstate'])window.addEventListener(ev,()=>{if(location.search||location.hash)window[block]=true});
})();
