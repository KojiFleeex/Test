from PIL import Image, ImageDraw
import json,sys
# name, video, frame, x,y,w,h
C=[("deck_v05_08","v05",8,100,640,240,214),("deck_v05_06","v05",6,180,640,240,214),("hull_v05_03","v05",3,0,680,300,174),
("water_near_v05_01","v05",1,200,640,240,214),("sea_far_v05_03","v05",3,0,0,300,200),("wave_v05_21","v05",21,0,640,240,214),
("sky_v05_05","v05",5,0,0,240,200),("kitchen_wall_v05_16","v05",16,200,0,240,300),("cabinet_v05_16","v05",16,240,640,240,214),
("porthole_v05_16","v05",16,0,170,130,170),("clouds_v03_02","v03",2,0,0,240,250),("mud_water_v03_03","v03",3,0,380,240,240),
("sandbag_v03_02","v03",2,0,480,300,200),("bark_v03_06","v03",6,100,0,260,300),("trench_wood_v03_12","v03",12,0,230,300,250),
("sand_ground_v03_10","v03",10,0,650,300,204),("crack_soil_v03_10","v03",10,0,0,300,200),("tube_metal_v03_20","v03",20,100,0,260,300),
("rail_gravel_v04_01","v04",1,0,600,240,254),("canyon_v04_04","v04",4,100,0,300,250),("sky_v04_02","v04",2,0,0,300,200),
("pier_v04_18","v04",18,0,500,300,350),("station_glass_v04_12","v04",12,0,0,300,250),("sleepers_v04_17","v04",17,0,0,300,250),
("yellow_rail_v04_14","v04",14,0,640,300,214),("stone_wall_v01_03","v01",3,0,0,240,250),("velvet_v01_02","v01",2,100,0,280,300),
("castle_v01_09","v01",9,0,0,300,300),("grass_v01_11","v01",11,0,600,240,254),("stone_floor_v01_06","v01",6,0,500,300,250),
("gold_dragon_v01_19","v01",19,50,0,300,300),("bell_v01_04","v01",4,0,100,300,400),("sunset_sky_v01_10","v01",10,0,0,480,300),
("night_hill_v01_14","v01",14,0,0,480,300),("greenbrick_v02_04","v02",4,0,0,300,300),("floor_tile_v02_07","v02",7,0,550,300,300),
("glass_door_v02_05","v02",5,0,0,300,400),("office_ceiling_v02_02","v02",2,0,0,300,200),("glass_tower_v02_13","v02",13,0,0,300,400),
("blue_wall_v02_19","v02",19,0,0,300,300),("carpet_v06_03","v06",3,0,550,300,300),("shelf_v06_06","v06",6,0,100,350,350),
("alley_wall_v06_10","v06",10,0,0,300,300),("street_v06_01","v06",1,0,0,300,500),("wet_floor_v06_13","v06",13,0,600,300,254),
("ceiling_v06_02","v06",2,0,0,300,250),("floor_rings_v07_02","v07",2,0,600,300,254),("wall_v07_01","v07",1,0,0,200,300),
("wood_bar_v07_07","v07",7,0,0,300,300),("water_v07_09","v07",9,0,100,300,300),("elevator_v07_11","v07",11,60,0,360,400),
]
out=[]
for n,v,fi,x,y,w,h in C:
    im=Image.open(f"f/{v}_{fi:02d}.png").convert("RGB")
    c=im.crop((x,y,x+w,y+h)); s=3
    c=c.resize((w*s,h*s),Image.LANCZOS); c.save(f"crops/{n}.png")
print(len(C))
# mosaics 6 per sheet (3 cols x2) cell 480x400 fit
import math
for k in range(0,len(C),6):
    sh=Image.new("RGB",(1440,820),(20,20,20)); d=ImageDraw.Draw(sh)
    for j,(n,*_) in enumerate(C[k:k+6]):
        c=Image.open(f"crops/{n}.png"); c.thumbnail((480,400))
        X=(j%3)*480;Y=(j//3)*410
        sh.paste(c,(X,Y)); d.text((X+4,Y+2),n,fill=(255,255,0))
    sh.save(f"mos_{k//6+1}.jpg",quality=88)
