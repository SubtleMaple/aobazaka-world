// Camera keys also work with scripts/look.mjs. Time and weather for each exposure.
import {places} from '../src/player/places.js'
import {views} from './views.mjs'
import assert from 'node:assert/strict'
const pairs=[
 [['first','在路口等一盏灯',20.25,2],['aisle','穿过自动门',20.3,2]],
 [['yamada','黄出租车的转角',20.9,2],['sakeHall','木柜上的地酒',21.1,2]],
 [['glass','午前的玻璃屋',11.33,0],['flowers','花盆之间',11.36,0]],
 [['hill','山樱坂的最后一户',21.5,2],['irori','围炉边',21.55,2]],
 [['a1','地面入口 A1',20.46,2],['metro','驶往水之宫',20.56,2]],
 [['komichi','灯笼小路',19.44,2],['produce','八百屋的果摊',10.2,0]],
 [['ramen','深夜的月见屋',22.2,2],['counter','留一张圆凳',22.28,2]],
 [['sento','暖帘下',18.67,0],['pool','瓷砖上的富士山',18.77,0]],
 [['laundry','雨夜也亮着灯',23.21,2],['washers','等衣服烘干',23.23,2]],
 [['post','街角的小邮局',15.36,0],['postbox','一张寄给自己的明信片',15.49,0]],
 [['park','放学路上',16.33,0],['octopus','章鱼滑梯',16.38,0]],
 [['canal','翡翠川的晚霞',17.62,0],['redbridge','雨里的朱桥',20.96,2]],
 [['gate','参道的石灯笼',21.26,2],['shrine','拜殿前',9.05,0]],
 [['stepping','沿石桥入园',12.83,0],['tearoom','一席茶',13.03,0]],
 [['bus','终点站',17.56,0],['busfront','开往青叶坂的班车',17.63,0]],
 [['vinyl','雨中的旧唱片店',20.9,2],['discRoom','试听台边',21.05,2]],
 [['deck','穿过隧道后的海景台',10.76,0],['perch','指示牌上的海鸥',10.87,0,{dt:0}]],
 [['tramSide','潮见坂电停',17.53,0],['cabin','三〇二号电车',17.62,0]],
 [['coffee','汐待咖啡的雨篷',20.15,2],['latteRoom','吧台上的手作蛋糕',15.29,0]],
 [['waveRock','退潮时的海上鸟居',17.69,0],['tide','沿着浪花走',8.29,0]],
 [['seaStation','海边的 B1 口',20.73,2],['seaArrival','终点站的海港壁画',20.83,2,{train:64}]],
 [['fishFront','鱼市的提灯',19.69,2],['fishHall','清晨的鲜鱼摊',7.51,0]],
 [['dock','港口的灯火',20.8,2],['fishingWest','木栈桥边',10.4,0]],
 [['pier','长堤尽头的灯塔',16.84,0],['gallery','十米之上的海岸线',14.76,0]]
]
const extra=[
 ['first','借一把透明伞',20.25,2,{name:'umbrella',umbrella:true,dt:1.6}],
 ['mike','售货机上的三花猫',20.11,2,{dt:.469,action:'cat',args:[-33.611,1.44,-34.525,2.492,.861,.18]}],
 ['coachAd','青叶线的车厢',20.39,2],
 ['gateSea','夜里的潮声',21.27,2],
 ['koi','茶寮的锦鲤',12.87,0,{dt:8.36,action:'fish'}],
 ['conductor','老电车的驾驶台',20.05,2],
 ['archWest','沿山脚去海边',12.13,0],
 ['guestroom','雨夜留宿',20.9,2]
]
function view([key,title,h,w,props={}],p,index){
 assert.ok(views[key],key)
 return {name:key,key,title,h,w,dt:.73,train:6,...props,id:p?.id,index}
}
assert.equal(pairs.length,places.length)
export const photos=pairs.flatMap((pair,j)=>pair.map((args,k)=>view(args,places[j],2*j+k)))
export const album=photos.concat(extra.map((args,j)=>view(args,null,photos.length+j)))
assert.equal(new Set(album.map(p=>p.name)).size,album.length)

