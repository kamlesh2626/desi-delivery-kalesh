const socket = io();
const $ = id => document.getElementById(id);
let myId=null, roomState=null, keys={up:false,down:false,left:false,right:false};
const canvas=$("world"), ctx=canvas.getContext("2d");
socket.on("connect",()=>$("status").textContent="● Online");
socket.on("disconnect",()=>$("status").textContent="● Reconnecting…");
function enter(payload){if(!payload.ok){$("error").textContent=payload.error;return}myId=payload.id;$("roomCode").textContent=payload.code;$("lobby").hidden=true;$("game").hidden=false;$("error").textContent="";}
$("create").onclick=()=>socket.emit("createRoom",{name:$("name").value},enter);
$("join").onclick=()=>socket.emit("joinRoom",{name:$("name").value,code:$("code").value},enter);
$("copy").onclick=()=>{const url=location.origin+"?room="+$("roomCode").textContent;navigator.clipboard?.writeText(url);$("copy").textContent="Copied!";};
const params=new URLSearchParams(location.search);if(params.get("room"))$("code").value=params.get("room");
socket.on("state",s=>{roomState=s;$("players").textContent=s.players.length+"/6";const me=s.players.find(p=>p.id===myId);$("score").textContent=me?me.score:0;});
function send(){socket.emit("input",keys)}setInterval(send,40);
window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();const map={w:"up",arrowup:"up",s:"down",arrowdown:"down",a:"left",arrowleft:"left",d:"right",arrowright:"right"};if(map[k]){keys[map[k]]=true;e.preventDefault();}});
window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();const map={w:"up",arrowup:"up",s:"down",arrowdown:"down",a:"left",arrowleft:"left",d:"right",arrowright:"right"};if(map[k]){keys[map[k]]=false;e.preventDefault();}});
document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();keys[k]=true});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});
function drawRoad(){ctx.fillStyle="#789b78";ctx.fillRect(0,0,800,520);ctx.fillStyle="#777b80";ctx.fillRect(0,75,800,110);ctx.fillRect(0,335,800,110);ctx.fillRect(100,0,105,520);ctx.fillRect(585,0,105,520);ctx.strokeStyle="#f8e7a1";ctx.lineWidth=3;ctx.setLineDash([22,18]);[[0,130,800,130],[0,390,800,390],[152,0,152,520],[637,0,637,520]].forEach(a=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[2],a[3]);ctx.stroke()});ctx.setLineDash([]);ctx.fillStyle="#557b55";for(let x=25;x<800;x+=95)for(let y=25;y<520;y+=95){if((x<95||x>710)&&(y<65||y>455)){ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();}}}
function scooter(p){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle="#17202d";ctx.beginPath();ctx.ellipse(-7,0,15,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.color;ctx.beginPath();ctx.roundRect(-13,-8,25,16,6);ctx.fill();ctx.fillStyle="#ffe9a6";ctx.beginPath();ctx.arc(12,0,4,0,Math.PI*2);ctx.fill();ctx.restore();ctx.fillStyle="#fff";ctx.font="12px system-ui";ctx.textAlign="center";ctx.fillText(p.name,p.x,p.y-18);}
function render(){requestAnimationFrame(render);if($("game").hidden)return;drawRoad();if(!roomState)return;const pkg=roomState.package;ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.roundRect(pkg.x-11,pkg.y-11,22,22,4);ctx.fill();ctx.fillStyle="#78350f";ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.fillText("₹",pkg.x,pkg.y+5);roomState.players.forEach(scooter);ctx.fillStyle="#142033";ctx.font="13px system-ui";ctx.textAlign="left";ctx.fillText("DELIVERY ZONE • Pick up the parcel!",14,22);}
requestAnimationFrame(render);