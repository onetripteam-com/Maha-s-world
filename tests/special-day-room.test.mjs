import test from 'node:test';
import assert from 'node:assert/strict';
import {specialRoomDay,SPECIAL_ROOM_DAYS,specialRoomImage,preloadSpecialRoomImage,SPECIAL_ROOM_FALLBACK} from '../js/special-days.js';
const inKuwait=(year,month,day,hour=12)=>new Date(Date.UTC(year,month-1,day,hour-3));
test('seven unique special scenes with correctly assigned images',()=>{
 assert.equal(SPECIAL_ROOM_DAYS.length,7);
 assert.equal(new Set(SPECIAL_ROOM_DAYS.map(x=>x.id)).size,7);
 assert.equal(new Set(SPECIAL_ROOM_DAYS.map(x=>x.image)).size,7);
 for(const day of SPECIAL_ROOM_DAYS)assert.match(specialRoomImage(day),/^\.\/assets\/special-days\/.*\.avif$/);
});
test('only the exact date in Kuwait unlocks each special room',()=>{
 const dates=[
 ['newyear',2027,1,1],['womensday',2027,3,8],['palmsunday',2027,3,21],
 ['easter',2027,3,28],['birthday',2027,7,7],['onam',2027,9,12],['christmas',2027,12,25]
 ];
 for(const [id,y,m,d] of dates){
  assert.equal(specialRoomDay(inKuwait(y,m,d))?.id,id);
  const before=inKuwait(y,m,d,0);before.setTime(before.getTime()-1000);
  assert.notEqual(specialRoomDay(before)?.id,id);
  const after=inKuwait(y,m,d,0);after.setUTCDate(after.getUTCDate()+1);
  assert.notEqual(specialRoomDay(after)?.id,id);
 }
});
test('23:59 Kuwait stays locked, midnight Kuwait unlocks, next midnight closes',()=>{
 assert.equal(specialRoomDay(new Date('2026-12-24T20:59:59Z')),null);
 assert.equal(specialRoomDay(new Date('2026-12-24T21:00:00Z'))?.id,'christmas');
 assert.equal(specialRoomDay(new Date('2026-12-25T20:59:59Z'))?.id,'christmas');
 assert.equal(specialRoomDay(new Date('2026-12-25T21:00:00Z')),null);
});

test('missing special-day artwork falls back without hiding existing room features',async()=>{
 const OriginalImage=globalThis.Image;
 class BrokenImage{set src(value){this.requested=value;queueMicrotask(()=>this.onerror?.());}}
 globalThis.Image=BrokenImage;
 try{
  for(const day of SPECIAL_ROOM_DAYS)assert.equal(await preloadSpecialRoomImage(day),SPECIAL_ROOM_FALLBACK,day.id);
  assert.equal(await preloadSpecialRoomImage(null),SPECIAL_ROOM_FALLBACK);
 }finally{if(OriginalImage===undefined)delete globalThis.Image;else globalThis.Image=OriginalImage;}
});
