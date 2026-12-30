/* GAMBIT — self-contained local search. Positive scores favour White.
 * A request owns its worker. Closing the analysis pane can immediately
 * terminate it, even during a deep search. No server or remote scripts.
 */
(function (host) {
  'use strict';
  function calculate(fen, options) {
    const level = options.level, limit = options.limit;
    const now = () => performance.now();
    const deadline = now() + options.ms;
    const MATE = 99000, INF = 100000, timeout = {};
    let nodes = 0;

    // Squares use four bits per file, so 0x88 detects off-board steps.
    // White pieces are positive, Black negative. Increasing rank is north.
    const squares = [], names = [], board = new Int8Array(128);
    const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
    const value = [0, 100, 325, 338, 505, 940, 0];
    const orth = [1,-1,16,-16], diag = [15,17,-15,-17];
    const rays = orth.concat(diag);
    const jumps = [14,18,-14,-18,31,33,-31,-33];
    const steps = [[],[],jumps,diag,orth,rays,rays];
    const rookMask = new Uint8Array(128).fill(15);
    rookMask[0] = 13; rookMask[7] = 14; rookMask[4] = 12;
    rookMask[112] = 7; rookMask[119] = 11; rookMask[116] = 3;
    for (let s=0; s<120; s++) {
      if (s & 0x88) continue;
      squares.push(s);
      names[s] = 'abcdefgh'[s&7] + ((s>>4)+1);
    }
    const fields = fen.trim().split(/\s+/);
    let side = fields[1] === 'w' ? 1 : -1;
    let castle = 0, ep = names.indexOf(fields[3]), half = +fields[4] || 0;
    let whiteKing = -1, blackKing = -1;
    for (let i=0; i<4; i++) if (fields[2].includes('KQkq'[i])) castle |= 1<<i;
    fields[0].split('/').forEach((row, i) => {
      let s = (7-i)*16;
      for (const c of row) {
        if (+c) { s += +c; continue; }
        const t = ' pnbrqk'.indexOf(c.toLowerCase());
        board[s] = c === c.toUpperCase() ? t : -t;
        if (c === 'K') whiteKing = s;
        if (c === 'k') blackKing = s;
        s++;
      }
    });
    if (whiteKing < 0 || blackKing < 0) throw Error('Missing king');
    const uci = m => names[m&127] + names[(m>>7)&127] + ('  nbrq'[m>>14] || '').trim();

    function attacked(s, by) {
      if (board[s-16*by+1]===by || board[s-16*by-1]===by) return true;
      for (const d of jumps) if (board[s+d]===by*N) return true;
      for (let j=0; j<8; j++) {
        const d=rays[j];
        for (let t=s+d; !(t&0x88); t+=d) {
          const p=board[t]*by;
          if (!p) continue;
          if (p===Q || p===(j<4?R:B) || (p===K && t===s+d)) return true;
          break;
        }
      }
      return false;
    }
    const king = () => side===1 ? whiteKing : blackKing;
    function pawnMove(list,s,t) {
      if ((t>>4)===0 || (t>>4)===7) {
        for (let p=Q; p>=N; p--) list.push(s | t<<7 | p<<14);
      } else list.push(s | t<<7);
    }
    function generate(list, forced) {
      list.length=0;
      for (let i=0; i<64; i++) {
        const s=squares[i], p=board[s]*side;
        if (p<=0) continue;
        if (p===P) {
          const advance=s+16*side;
          if (advance & 0x88) continue;
          if (!board[advance]) {
            if (!forced || (advance>>4)===7 || advance<8) pawnMove(list,s,advance);
            if (!forced && (s>>4)===(side===1?1:6) && !board[advance+16*side])
              list.push(s | (advance+16*side)<<7);
          }
          for (let t=advance-1; t<=advance+1; t+=2)
            if (!(t&0x88) && (board[t]*side<0 || (t===ep && board[t-side*16]===-side)))
              pawnMove(list,s,t);
          continue;
        }
        const slide=p>=B && p<=Q;
        for (const d of steps[p]) {
          for (let t=s+d; !(t&0x88); t+=d) {
            if (board[t]*side>0) break;
            if (!forced || board[t]) list.push(s | t<<7);
            if (!slide || board[t]) break;
          }
        }
        if (p!==K || forced || !castle || s!==(side===1?4:116)) continue;
        const rights=side===1?castle:castle>>2;
        if (!(rights&3) || attacked(s,-side)) continue;
        if ((rights&1) && !board[s+1] && !board[s+2] && board[s+3]===R*side && !attacked(s+1,-side))
          list.push(s | (s+2)<<7);
        if ((rights&2) && !board[s-1] && !board[s-2] && !board[s-3] && board[s-4]===R*side && !attacked(s-1,-side))
          list.push(s | (s-2)<<7);
      }
    }

    // Small incremental fingerprint for repeated positions and ordering.
    const terms=new Int32Array(13*128);
    let seed=723491;
    for (let i=0; i<terms.length; i++) {
      seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5;
      if ((i>>7)!==6) terms[i]=seed;
    }
    let key=0;
    for (const s of squares) key ^= terms[(board[s]+6)*128+s];
    const signature = () => key ^ (castle<<8) ^ (ep+1) ^ (side<0?0x4000:0);
    const stack=Array.from({length:64},()=>({
      list:[], priority:[], line:[], killer:0, cap:0, type:0, capturedAt:0, ep:0, half:0, castle:0, key:0, hash:0
    }));
    function write(s,p) {
      key ^= terms[(board[s]+6)*128+s] ^ terms[(p+6)*128+s];
      board[s]=p;
    }
    function make(m,ply) {
      const s=m&127,t=(m>>7)&127,p=board[s],type=p*side, u=stack[ply];
      const capturedAt=type===P && t===ep && !board[t]?t-side*16:t;
      u.key=key; u.type=p; u.capturedAt=capturedAt; u.cap=board[capturedAt];
      u.castle=castle; u.ep=ep; u.half=half;
      if (capturedAt!==t) write(capturedAt,0);
      write(s,0); write(t,m>>14 ? side*(m>>14) : p);
      if (type===K) {
        if (side===1) whiteKing=t; else blackKing=t;
        if (Math.abs(t-s)===2) {
          write(t>s?s+3:s-4,0); write((s+t)>>1,R*side);
        }
      }
      castle &= rookMask[s] & rookMask[t];
      ep=type===P && Math.abs(s-t)===32 ? ((s+t)>>1) : -1;
      half=type===P || u.cap ? 0 : half+1;
      side=-side;
      return !attacked(side<0?whiteKing:blackKing,side);
    }
    function undo(m,ply) {
      const s=m&127,t=(m>>7)&127,u=stack[ply];
      side=-side;
      board[s]=u.type; board[t]=0; board[u.capturedAt]=u.cap;
      if (u.type===K*side) {
        if (side===1) whiteKing=s; else blackKing=s;
        if (Math.abs(t-s)===2) {
          board[t>s?s+3:s-4]=R*side; board[(s+t)>>1]=0;
        }
      }
      castle=u.castle; ep=u.ep; half=u.half; key=u.key;
    }
    function hasMove(ply) {
      const list=stack[ply].list;
      generate(list,false);
      for (let i=0;i<list.length;i++) {
        const ok=make(list[i],ply); undo(list[i],ply);
        if (ok) return true;
      }
      return false;
    }
    function drawn(ply) {
      if (half>=100) return true;
      const hash=stack[ply].hash=signature();
      let count=1;
      for (let i=ply-4;i>=Math.max(0,ply-half);i-=2)
        if (stack[i].hash===hash && ++count>=3) return true;
      let n=0, bishopColor=-1;
      for (let i=0; i<64; i++) {
        const s=squares[i],p=Math.abs(board[s]);
        if (p===0 || p===K) continue;
        if (p===N) { if (++n>1 || bishopColor!==-1) return false; }
        else if (p===B) {
          const color=(s+(s>>4))&1;
          if (n || (bishopColor!==-1 && bishopColor!==color)) return false;
          bishopColor=color;
        } else return false;
      }
      return true;
    }
    function distance(a,b) {
      return Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>4)-(b>>4)));
    }
    // Centre control, development, rook files, pawn structure and king safety.
    const center=new Int16Array(128);
    const ps=Array.from({length:7},()=>new Int16Array(128));
    for (const s of squares) {
      const f=s&7, r=s>>4, dx=Math.abs(f-3.5),dy=Math.abs(r-3.5);
      const c=center[s]=7-dx-dy;
      ps[P][s]=3*r+4*c+(dx<1 && (r===3||r===4)?24:0)-(dx<1&&r===1?10:0);
      ps[N][s]=11*c-39-(r===0?10:0)-(dx>3?16:0);
      ps[B][s]=5*c-12-(r===0?13:0);
      ps[R][s]=(r===6?26:0)+(dx<1?8:0);
      ps[Q][s]=2*c-(r>2?8:0);
    }
    const whiteFiles=new Uint8Array(10),blackFiles=new Uint8Array(10);
    const wm=new Int8Array(10),bm=new Int8Array(10);
    const bonus=[0,0,4,9,19,42,87,0];
    function evaluate() {
      let result=0, wb=0, bb=0, units=0;
      whiteFiles.fill(0);blackFiles.fill(0);wm.fill(-1);bm.fill(8);
      for (let i=0;i<64;i++) {
        const s=squares[i],piece=board[s];
        if (!piece) continue;
        const us=piece>0?1:-1,p=piece*us,rank=s>>4,file=(s&7)+1;
        result+=us*(value[p]+ps[p][us>0?s:s^112]);
        if (p===P) {
          if (us>0) {whiteFiles[file]++;wm[file]=Math.max(wm[file],rank);}
          else {blackFiles[file]++;bm[file]=Math.min(bm[file],rank);}
        } else if (p!==K) {
          units+=p===Q?4:p===R?2:1;
          if (p===B) {if(us>0) wb++;else bb++;}
        }
      }
      result+=(wb>=2?30:0)-(bb>=2?30:0);
      for (let f=1;f<=8;f++) {
        if (whiteFiles[f]) {
          result-=(whiteFiles[f]-1)*15;
          if (!whiteFiles[f-1] && !whiteFiles[f+1]) result-=13;
          if (Math.min(bm[f-1],bm[f],bm[f+1])>wm[f]) result+=bonus[wm[f]];
        }
        if (blackFiles[f]) {
          result+=(blackFiles[f]-1)*15;
          if (!blackFiles[f-1] && !blackFiles[f+1]) result+=13;
          if (Math.max(wm[f-1],wm[f],wm[f+1])<bm[f]) result-=bonus[7-bm[f]];
        }
      }
      for (let i=0;i<64;i++) {
        const s=squares[i],file=(s&7)+1;
        if (board[s]===R && !whiteFiles[file]) result+=blackFiles[file]?10:20;
        if (board[s]===-R && !blackFiles[file]) result-=whiteFiles[file]?10:20;
      }
      if (units>=8) {
        for (const us of [1,-1]) {
          const k=us===1?whiteKing:blackKing;
          const home=us===1?k:k^112;
          let shelter=home<8 ? (home<3||home>5?35:0) : -26;
          for (let d=-1;d<=1;d++) if (board[k+16*us+d]===us) shelter+=10;
          result+=us*shelter;
        }
      } else {
        result+=9*(center[whiteKing]-center[blackKing]);
        if (Math.abs(result)>210) result+=Math.sign(result)*8*(7-distance(whiteKing,blackKing));
      }
      return result*side+7;
    }

    // Iterative deepening stores the previous best move in a small table.
    // Only ordering depends on it. Every move must still pass legality.
    const ordering=new Int32Array(65536);
    function order(list,weights,best,killerMove) {
      for(let i=0;i<list.length;i++){
        const m=list[i],s=m&127,t=(m>>7)&127;
        const victim=Math.abs(board[t]),type=Math.abs(board[s]);
        const weight=m===best ? 1000000 :
          (m>>14 ? 20000+value[m>>14] : 0)
          +(victim?10000+16*value[victim]-value[type]:0)
          +(m===killerMove?4000:0)
          +(type===K&&Math.abs(s-t)===2?300:0)
          +center[t]-center[s];
        let j=i;
        while(j && weights[j-1]<weight){
          weights[j]=weights[j-1];list[j]=list[j-1];j--;
        }
        weights[j]=weight;list[j]=m;
      }
    }
    function search(depth,alpha,beta,ply) {
      if (((++nodes)&255)===0 && now()>deadline) throw timeout;
      const u=stack[ply], list=u.list;
      u.line.length=0;
      const check=attacked(king(),-side);
      if (drawn(ply)) return check&&!hasMove(ply)?-MATE+ply:0;
      if (ply>=48) return evaluate();
      const quiet=depth<=0 && !check;
      let top=-INF,bestMove=0;
      if (quiet) {
        top=evaluate();
        // Captures inside a tactical sequence can also lead to stalemate.
        if (!hasMove(ply)) return 0;
        if (top>=beta || depth<=-6) return top;
        if (top>alpha) alpha=top;
      }
      const index=u.hash&65535;
      generate(list,quiet);
      order(list,u.priority,ordering[index],u.killer);
      for (let i=0;i<list.length;i++) {
        const m=list[i];
        if (!make(m,ply)) {undo(m,ply);continue;}
        let score;
        if (bestMove && depth>=2) {
          score=-search(depth-1,-alpha-1,-alpha,ply+1);
          if (score>alpha && score<beta) score=-search(depth-1,-beta,-alpha,ply+1);
        } else score=-search(depth-1,-beta,-alpha,ply+1);
        undo(m,ply);
        if (score<=top) continue;
        bestMove=m;top=score;
        if (top>alpha) alpha=top;
        u.line[0]=m;
        const child=stack[ply+1].line;
        u.line.length=Math.min(child.length+1,16);
        for (let j=1;j<u.line.length;j++) u.line[j]=child[j-1];
        if (alpha>=beta) {
          if (!u.cap) u.killer=m;
          break;
        }
      }
      if (bestMove) ordering[index]=bestMove;
      if (top===-INF) return check ? -MATE+ply : 0;
      return top;
    }
    const startSide=side;
    const root=stack[0];
    const empty={lines:[],move:null,depth:0,nodes:0};
    if (drawn(0)) return empty;
    const moves=[];
    generate(root.list,false);
    for (const m of root.list) {
      if (make(m,0)) moves.push({m,score:-evaluate(),line:[m]});
      undo(m,0);
    }
    if (!moves.length) return empty;
    const sort=(a,b)=>b.score-a.score;
    moves.sort(sort);
    let depth=0, ranked=moves;
    const keep=Math.max(limit,[0,12,6,4,2,1][level]);
    const max=[0,2,3,4,6,12][level];
    try {
      for (let d=1;d<=max;d++) {
        const current=[];
        let floor=-INF;
        for (const item of ranked) {
          if (now()>deadline) throw timeout;
          make(item.m,0);
          const score=-search(d-1,-INF,-floor,1);
          const line=[item.m,...stack[1].line];
          undo(item.m,0);
          current.push({m:item.m,score,line});
          if (current.length>=keep && score>floor) {
            current.sort(sort);
            floor=current[keep-1].score;
          }
        }
        ranked=current.sort(sort);
        depth=d;
        if (ranked[0].score>=MATE-d) break;
      }
    } catch (e) {
      // A timeout can interrupt make/undo; discard the unfinished pass.
      if (e!==timeout) throw e;
    }
    const choices=ranked.slice(0,keep).filter(it=>ranked[0].score-it.score<=[0,600,230,55,12,0][level]);
    let index=0;
    if (level===1 && Math.random()<.28) index=Math.floor(Math.random()*ranked.length);
    else if (level<5) index=Math.floor(Math.pow(Math.random(),[0,1.15,1.85,3,6][level])*choices.length);
    const lines=ranked.slice(0,limit).map(it=>({
      moves:it.line.map(uci),
      score:startSide*(Math.abs(it.score)>MATE-100 ? Math.sign(it.score)*MATE : it.score)
    }));
    return {move:uci(ranked[index].m),lines,depth,nodes};
  }

  let pending;
  function cancel() {
    if (pending) pending.finish({cancelled:true,move:null,lines:[],depth:0,nodes:0});
  }
  function analyse(fen, opts={}) {
    cancel();
    const level=Math.max(1,Math.min(5,Math.trunc(opts.level)||5));
    const options={level,ms:Math.max(10,Math.min(30000,Math.round(opts.ms)||[0,100,180,320,570,1100][level])),
      limit:Math.max(1,Math.min(32,Math.trunc(opts.limit)||3))};
    return new Promise((resolve,reject)=>{
      let worker,url,timer;
      const release=()=>{
        clearTimeout(timer);
        if(worker)worker.terminate();
        if(url)URL.revokeObjectURL(url);
        worker=url=null;
      };
      const task={finish(result,err){
        if(pending!==task)return;
        pending=null;release();
        if(err)reject(err);else resolve(result);
      }};
      pending=task;
      function fallback(){
        if(pending!==task)return;
        release();
        timer=setTimeout(()=>{
          try{ task.finish(calculate(fen,{...options,ms:Math.min(95,options.ms)})); }
          catch(e){task.finish(null,e);}
        },0);
      }
      try {
        const code='onmessage = e => postMessage(('+calculate.toString()+')(e.data.fen,e.data.options))';
        url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        worker=new Worker(url);
        worker.onmessage=e=>task.finish(e.data);
        worker.onerror=e=>{e.preventDefault();fallback();};
        timer=setTimeout(fallback,options.ms+1800);
        worker.postMessage({fen,options});
      } catch {fallback();}
    });
  }
  host.Brain={analyse,cancel};
})(typeof window==='undefined'?globalThis:window);
