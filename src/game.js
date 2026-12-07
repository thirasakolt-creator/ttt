(() => {
  const W = 960, H = 640;
  const state = { zone: "farm", joystick: { x: 0, y: 0 }, seeds: 5, crops: 0, coins: 500 };

  class FarmScene extends Phaser.Scene {
    constructor(){ super("FarmScene"); }
    create(){
      this.worldLayer = this.add.container(0,0);
      this.drawZone("farm");
      this.plots = [];
      this.createFarmPlots();
      this.player = this.add.container(470,390);
      const shadow = this.add.ellipse(0,13,27,11,0x23442b,0.28);
      const body = this.add.ellipse(0,0,22,28,0x4d8ec7).setStrokeStyle(2,0xffffff);
      const head = this.add.circle(0,-17,10,0xf0c59b).setStrokeStyle(1,0x9c704f);
      const hat = this.add.ellipse(0,-25,23,8,0xd5a64d).setStrokeStyle(1,0x8b642d);
      const brim = this.add.rectangle(0,-21,25,3,0x8b642d);
      this.player.add([shadow,body,head,hat,brim]);
      this.physics.world.setBounds(0,0,1500,1100);
      this.physics.add.existing(this.player);
      this.player.body.setSize(18,18).setOffset(-9,-4);
      this.cameras.main.setBounds(0,0,1500,1100);
      this.cameras.main.startFollow(this.player,true,0.12,0.12);
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys("W,A,S,D");
      this.obstacles = this.physics.add.staticGroup();
      this.createObstacles();
      this.physics.add.collider(this.player,this.obstacles);
      this.gate = new Phaser.Geom.Rectangle(1390,490,70,100);
      this.zoneText = this.add.text(0,0,"",{fontFamily:"system-ui",fontSize:"16px",color:"#ffffff",backgroundColor:"#244b36",padding:{x:8,y:5}}).setScrollFactor(0).setDepth(100);
      this.zoneText.setPosition(18,18);
      this.showZoneLabel();
      this.input.keyboard.on("keydown-SPACE",()=>this.performAction());
      document.getElementById("action-button").addEventListener("click",()=>this.performAction());
      this.actionButton=document.getElementById("action-button");
      this.actionLabel=document.getElementById("action-label");
      this.actionIcon=document.getElementById("action-icon");
      this.updateHud();
      this.lastGate = 0;
    }
    drawZone(zone){
      this.worldLayer.removeAll(true);
      const g = this.add.graphics();
      g.fillStyle(zone==="farm"?0x83bd72:0x8fc47c,1); g.fillRect(0,0,1500,1100);
      // soft ground variation
      for(let y=30;y<1100;y+=90) for(let x=30;x<1500;x+=110){
        g.fillStyle(((x+y)/20)%3<1?0x91c77e:0x79b56b,0.18); g.fillEllipse(x,y,45,24);
      }
      // paths
      g.fillStyle(0xd6b783,1); g.fillRoundedRect(0,485,1500,76,20);
      g.fillStyle(0xe2c797,0.65); g.fillRoundedRect(0,496,1500,5,3);
      if(zone==="farm"){
        this.drawHouse(g,230,190);
        this.drawBarn(g,1050,210);
        this.drawPlots(g,440,190);
        this.drawTree(g,120,430); this.drawTree(g,340,650); this.drawTree(g,1220,680);
        this.drawFence(g,45,70,1370,900);
        this.drawGate(g,1390,485);
        this.addWorldText("MY FARM",750,80);
        this.addWorldText("เดินไปที่ประตูด้านขวาเพื่อเข้าเมือง",760,600);
      } else {
        this.drawShop(g,250,180); this.drawShop(g,600,180); this.drawTree(g,980,300);
        this.drawGate(g,40,485);
        this.addWorldText("CENTRAL TOWN",750,80);
        this.addWorldText("พื้นที่เมืองส่วนกลาง — ระบบออนไลน์จะเพิ่มใน Phase 5",750,600);
      }
      this.worldLayer.add(g);
    }
    drawHouse(g,x,y){
      g.fillStyle(0x8d6849,1); g.fillRoundedRect(x-12,y+42,190,110,8);
      g.fillStyle(0xf0d7a6,1); g.fillRect(x,y+50,165,100);
      g.fillStyle(0xb85e4b,1); g.fillTriangle(x-22,y+55,x+82,y-22,x+190,y+55);
      g.fillStyle(0x704b38,1); g.fillRect(x+70,y+95,35,55);
      g.fillStyle(0x8ac6db,1); g.fillRect(x+18,y+80,32,28); g.fillRect(x+125,y+80,25,28);
    }
    drawBarn(g,x,y){
      g.fillStyle(0xe9d4a8,1); g.fillRect(x,y+25,160,105);
      g.fillStyle(0xa94e43,1); g.fillTriangle(x-12,y+30,x+80,y-30,x+172,y+30);
      g.lineStyle(5,0x8a493e,1); g.strokeRect(x+48,y+65,64,65);
      g.lineBetween(x+80,y+65,x+80,y+130);
    }
    drawPlots(g,x,y){
      for(let r=0;r<2;r++) for(let c=0;c<4;c++){
        const px=x+c*78, py=y+r*82;
        g.fillStyle(0x8a6041,1); g.fillRoundedRect(px,py,64,58,5);
        for(let i=0;i<3;i++){g.fillStyle(0x5b9d4e,1);g.fillEllipse(px+16+i*16,py+28,12,19);g.fillStyle(0xb4d86d,1);g.fillCircle(px+16+i*16,py+18,4);}
      }
    }
    drawTree(g,x,y){
      g.fillStyle(0x765039,1);g.fillRect(x-7,y+8,14,32);
      g.fillStyle(0x3f8749,1);g.fillCircle(x,y,34);g.fillCircle(x-20,y+12,23);g.fillCircle(x+20,y+12,22);
      g.fillStyle(0x72b65e,0.9);g.fillCircle(x-9,y-12,15);
    }
    drawFence(g,x,y,w,h){
      g.lineStyle(8,0x9b754c,1);g.strokeRect(x,y,w,h);
      for(let px=x+35;px<x+w;px+=100){g.fillStyle(0xb58b5c,1);g.fillRect(px-4,y-8,8,16);g.fillRect(px-4,y+h-8,8,16);}
    }
    drawGate(g,x,y){
      g.fillStyle(0x79563b,1);g.fillRoundedRect(x,y,70,95,8);
      g.fillStyle(0xe6d1a4,1);g.fillRect(x+8,y+8,54,78);
      g.fillStyle(0x6b9b58,1);g.fillRect(x+17,y+18,36,58);
      g.fillStyle(0xf8e7b5,1);g.fillCircle(x+53,y+48,3);
    }
    drawShop(g,x,y){
      g.fillStyle(0xf0d9ad,1);g.fillRect(x,y+35,190,115);
      g.fillStyle(0x648bba,1);g.fillTriangle(x-12,y+40,x+95,y-25,x+202,y+40);
      g.fillStyle(0x9c5d43,1);g.fillRect(x+65,y+90,55,60);
      g.fillStyle(0xb8dce8,1);g.fillRect(x+15,y+65,38,35);g.fillRect(x+140,y+65,35,35);
    }
    addWorldText(text,x,y){
      const t=this.add.text(x,y,text,{fontFamily:"system-ui",fontSize:"20px",fontStyle:"bold",color:"#fff",stroke:"#315b39",strokeThickness:4});
      this.worldLayer.add(t);
    }
    createObstacles(){
      // Basic invisible collision blocks around house and barn; visual collision is refined in later phases.
      const a=this.add.zone(310,280,175,85); this.physics.add.existing(a,true); this.obstacles.add(a);
      const b=this.add.zone(1130,280,150,85); this.physics.add.existing(b,true); this.obstacles.add(b);
    }
    createFarmPlots(){
      this.plots=[];
      for(let r=0;r<2;r++) for(let c=0;c<4;c++){
        const x=440+c*78, y=190+r*82;
        this.plots.push({x:x+32,y:y+29,state:"empty",readyAt:0,graphic:null});
      }
      this.refreshPlots();
      this.plotLayer.setVisible(state.zone==="farm");
    }
    refreshPlots(){
      if(!this.plotLayer) this.plotLayer=this.add.container(0,0);
      this.plotLayer.removeAll(true);
      this.plots.forEach((plot)=>{
        const g=this.add.graphics();
        g.fillStyle(0x8a6041,1);g.fillRoundedRect(plot.x-32,plot.y-29,64,58,5);
        g.lineStyle(2,0x60432f,1);g.strokeRoundedRect(plot.x-32,plot.y-29,64,58,5);
        if(plot.state!=="empty"){
          const color=plot.state==="ready"?0xe7bd45:(plot.state==="watered"?0x4f9d54:0x78ad4c);
          g.fillStyle(color,1);
          if(plot.state==="ready") { g.fillCircle(plot.x,plot.y-7,12);g.fillCircle(plot.x-12,plot.y+4,8);g.fillCircle(plot.x+12,plot.y+4,8); }
          else {g.fillEllipse(plot.x,plot.y,13,24);g.fillEllipse(plot.x-10,plot.y+5,10,16);g.fillEllipse(plot.x+10,plot.y+5,10,16);}
        }
        this.plotLayer.add(g);
      });
    }
    updateHud(){
      document.getElementById("coins").textContent=`🪙 ${state.coins}`;
      document.getElementById("seed-count").textContent=`🌱 เมล็ด ${state.seeds}`;
      document.getElementById("crop-count").textContent=`🥕 ${state.crops}`;
    }
    getNearbyTarget(){
      if(state.zone==="farm"){
        const plot=this.plots.find(p=>Math.hypot(this.player.x-p.x,this.player.y-p.y)<62);
        if(plot){
          if(plot.state==="empty") return {type:"plot",plot,label:state.seeds>0?"ปลูกเมล็ด":"เมล็ดหมด",icon:"🌱",disabled:state.seeds<=0};
          if(plot.state==="seedling") return {type:"plot",plot,label:"รดน้ำ",icon:"💧"};
          if(plot.state==="watered" && Date.now()>=plot.readyAt){plot.state="ready";this.refreshPlots();}
          if(plot.state==="watered") return {type:"plot",plot,label:"กำลังเติบโต",icon:"⏳",disabled:true};
          if(plot.state==="ready") return {type:"plot",plot,label:"เก็บเกี่ยว",icon:"🥕"};
        }
      }
      if(state.zone==="farm" && this.player.x>1320 && this.player.y>430 && this.player.y<620) return {type:"gate",label:"เข้าเมือง",icon:"🚪"};
      if(state.zone==="town" && this.player.x<150 && this.player.y>430 && this.player.y<620) return {type:"gate",label:"กลับฟาร์ม",icon:"🚪"};
      return null;
    }
    performAction(){
      const target=this.getNearbyTarget(); if(!target||target.disabled)return;
      if(target.type==="gate"){this.tryGate();return;}
      const plot=target.plot;
      if(plot.state==="empty" && state.seeds>0){state.seeds--;plot.state="seedling";}
      else if(plot.state==="seedling"){plot.state="watered";plot.readyAt=Date.now()+12000;}
      else if(plot.state==="ready"){plot.state="empty";state.crops++;state.coins+=15;}
      this.refreshPlots();this.updateHud();
    }
    updateActionPrompt(){
      const target=this.getNearbyTarget();
      this.actionButton.disabled=!target||!!target.disabled;
      if(target){this.actionLabel.textContent=target.label;this.actionIcon.textContent=target.icon;}
      else {this.actionLabel.textContent="ACTION";this.actionIcon.textContent="✋";}
    }
    showZoneLabel(){
      document.getElementById("zone-name").textContent=state.zone==="farm"?"My Farm":"Central Town";
      this.zoneText.setText(state.zone==="farm"?"MY FARM":"CENTRAL TOWN");
    }
    tryGate(){
      const now=Date.now(); if(now-this.lastGate<800)return;
      const p=this.player;
      if(state.zone==="farm" && p.x>1320 && p.y>430 && p.y<620){this.changeZone("town",100,520);}
      else if(state.zone==="town" && p.x<150 && p.y>430 && p.y<620){this.changeZone("farm",1330,520);}
    }
    changeZone(zone,x,y){
      state.zone=zone; this.drawZone(zone); if(this.plotLayer)this.plotLayer.setVisible(zone==="farm"); this.player.setPosition(x,y);
      this.cameras.main.setBounds(0,0,1500,1100); this.showZoneLabel(); this.createObstacles(); if(zone==="farm")this.createFarmPlots();
      this.physics.world.colliders.destroy();
      this.physics.add.collider(this.player,this.obstacles);
      this.lastGate=Date.now();
    }
    update(){
      const speed=190;
      let dx=0,dy=0;
      if(this.cursors.left.isDown||this.keys.A.isDown)dx--;
      if(this.cursors.right.isDown||this.keys.D.isDown)dx++;
      if(this.cursors.up.isDown||this.keys.W.isDown)dy--;
      if(this.cursors.down.isDown||this.keys.S.isDown)dy++;
      dx+=state.joystick.x; dy+=state.joystick.y;
      const len=Math.hypot(dx,dy); if(len>1){dx/=len;dy/=len;}
      this.player.body.setVelocity(dx*speed,dy*speed);
      if(dx<-.1)this.player.setScale(-1,1); else if(dx>.1)this.player.setScale(1,1);
      if(state.zone==="farm"&&this.player.x>1320&&this.player.y>430&&this.player.y<620){
        this.zoneText.setText("กด ACTION เพื่อเข้า Central Town");
      } else if(state.zone==="town"&&this.player.x<150&&this.player.y>430&&this.player.y<620){
        this.zoneText.setText("กด ACTION เพื่อกลับ My Farm");
      } else this.showZoneLabel();
      if(this.player.x>1470)this.player.x=1470;
      if(this.player.x<30)this.player.x=30;
      if(this.player.y>1070)this.player.y=1070;
      if(this.player.y<30)this.player.y=30;
      this.updateActionPrompt();
    }
  }

  const config={type:Phaser.AUTO,parent:"game",backgroundColor:"#83bd72",scale:{mode:Phaser.Scale.RESIZE,width:W,height:H},physics:{default:"arcade",arcade:{debug:false}},scene:[FarmScene]};
  new Phaser.Game(config);

  // Touch joystick
  const base=document.getElementById("joystick"), stick=document.getElementById("stick");
  let active=false, pid=null;
  function move(e){
    const r=base.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
    let x=e.clientX-cx,y=e.clientY-cy, d=Math.hypot(x,y), max=34;
    if(d>max){x=x/d*max;y=y/d*max;}
    stick.style.transform=`translate(${x}px,${y}px)`;
    state.joystick.x=x/max;state.joystick.y=y/max;
  }
  base.addEventListener("pointerdown",e=>{active=true;pid=e.pointerId;base.setPointerCapture(pid);move(e);});
  base.addEventListener("pointermove",e=>{if(active&&e.pointerId===pid)move(e);});
  function stop(e){if(active&&(!e||e.pointerId===pid)){active=false;pid=null;stick.style.transform="translate(0,0)";state.joystick.x=0;state.joystick.y=0;}}
  base.addEventListener("pointerup",stop);base.addEventListener("pointercancel",stop);
})();