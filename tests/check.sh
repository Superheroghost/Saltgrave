# joins every script and checks syntax and clashing names, then builds
cat js/{core,rig,items,items2,world,room,player,combat,foes,foes2,bosses,bosses2,bosses3,voices,map1,map2,map3,map4,map5,map6,map7,map8,map9,story,story2,story3,clothes,regalia,scene,props2,stage,icons,paint,dress,life,main,hud,menus,ui,gallery}.js > tests/out/all.js && node --check tests/out/all.js && node build.cjs || exit 1
