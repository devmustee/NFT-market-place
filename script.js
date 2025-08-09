// Theme toggle with persistence and prefers-color-scheme fallback
(function(){
    const root = document.documentElement;
    const toggle = document.getElementById('theme-toggle');
    const icon = toggle.querySelector('.icon');
    const storageKey = 'pg_theme';
  
    // initial setup: try localStorage, then prefers-color-scheme
    function getInitialTheme(){
      try{
        const saved = localStorage.getItem(storageKey);
        if(saved) return saved;
      }catch(e){}
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  
    function applyTheme(t){
      if(t === 'dark') root.setAttribute('data-theme','dark');
      else root.removeAttribute('data-theme');
      icon.textContent = t === 'dark' ? '🌙' : '🌞';
      toggle.setAttribute('aria-pressed', t === 'dark');
    }
  
    // toggle handler
    toggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      try{ localStorage.setItem(storageKey, next); }catch(e){}
      applyTheme(next);
    });
  
    // allow keyboard toggle via Enter / Space when focused
    toggle.addEventListener('keydown', (e) => {
      if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); toggle.click(); }
    });
  
    // set year in footer (if present)
    const yearEl = document.getElementById('year');
    if(yearEl){ yearEl.textContent = new Date().getFullYear(); }
  
    // initial apply
    applyTheme(getInitialTheme());
  
    // small enhancement: animate cards visibility only after DOM content loaded
    document.addEventListener('DOMContentLoaded', ()=>{
      // cards already animate via CSS, but this assures animations trigger
      document.querySelectorAll('.card').forEach((c,i)=>{
        c.style.setProperty('--i', i);
      });

      // Initialize TonConnect UI button if available
      try{
        if(window.TON_CONNECT_UI){
          const tonConnectUI = new window.TON_CONNECT_UI.TonConnectUI({
            manifestUrl: './tonconnect-manifest.json'
          });
          tonConnectUI.renderWalletButton(document.getElementById('ton-connect'));
          window.tonConnectUI = tonConnectUI;

          // Optional: react to connection changes
          const addressSpan = document.getElementById('wallet-address');
          const statusDot = document.querySelector('.wallet-status');
          const disconnectBtn = document.getElementById('wallet-disconnect');
          function shortAddress(addr){
            if(!addr) return '';
            return addr.slice(0,4) + '…' + addr.slice(-4);
          }

          async function updateWalletUi(){
            const state = await tonConnectUI.getWallet();
            const isConnected = Boolean(state);
            document.body.toggleAttribute('data-wallet-connected', isConnected);
            if(isConnected){
              const addr = state.account?.address || '';
              if(addressSpan){
                addressSpan.textContent = shortAddress(addr);
                addressSpan.hidden = false;
              }
              if(statusDot){ statusDot.hidden = false; statusDot.classList.add('pulse'); }
              if(disconnectBtn){ disconnectBtn.hidden = false; }
            }else{
              if(addressSpan){ addressSpan.hidden = true; addressSpan.textContent = ''; }
              if(statusDot){ statusDot.hidden = true; statusDot.classList.remove('pulse'); }
              if(disconnectBtn){ disconnectBtn.hidden = true; }
            }
          }

          tonConnectUI.onStatusChange(updateWalletUi);
          updateWalletUi();

          if(disconnectBtn){
            disconnectBtn.addEventListener('click', async ()=>{
              try{ await tonConnectUI.disconnect(); }
              catch(_){ /* ignore */ }
              updateWalletUi();
            });
          }

          // Make the adjacent label open the wallet modal for convenience
          const label = document.querySelector('.wallet-label');
          if(label){
            const open = ()=> tonConnectUI.openModal();
            label.addEventListener('click', open);
            label.addEventListener('keydown', (e)=>{
              if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); }
            });
          }
        }
      }catch(e){
        // no-op if TonConnect script is not loaded
      }
    });
  })();