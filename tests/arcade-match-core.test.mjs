import test from 'node:test';
import assert from 'node:assert/strict';
import {SIZE,createBoard,matches,possible,adjacent,resolve,swap} from '../js/games/match-core.js';

function seeded(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
test('boards have 36 legal pieces, no initial matches and a possible move',()=>{
 for(let seed=1;seed<=100;seed++){const b=createBoard(seeded(seed));assert.equal(b.length,SIZE*SIZE);assert.ok(b.every(x=>x>=0&&x<5));assert.equal(matches(b).length,0);assert.ok(possible(b))}
});
test('adjacency excludes diagonal moves and row wrap',()=>{
 assert.equal(adjacent(0,1),true);assert.equal(adjacent(0,6),true);assert.equal(adjacent(5,6),false);assert.equal(adjacent(0,7),false);assert.equal(adjacent(-1,0),false)
});
test('invalid swaps return unchanged board',()=>{
 const b=createBoard(seeded(81));assert.deepEqual(resolve(b,0,35).board,b);
 let invalid=null;
 for(let i=0;i<b.length;i++)for(let j of [i+1,i+SIZE])if(j<b.length&&adjacent(i,j)&&!matches(swap(b,i,j)).length){invalid=[i,j];break}
 if(invalid){const r=resolve(b,...invalid);assert.equal(r.valid,false);assert.deepEqual(r.board,b)}
});
test('3500 valid swaps resolve, cascade, refill, and always permit a next move',()=>{
 for(let seed=1;seed<=100;seed++){const rand=seeded(seed),initial=createBoard(rand);let board=initial;
  for(let step=0;step<35;step++){const mv=possible(board);assert.ok(mv);const next=resolve(board,...mv,rand);assert.equal(next.valid,true);assert.ok(next.collected>=1);assert.equal(next.board.length,36);assert.ok(next.board.every(x=>x>=0&&x<15));assert.equal(matches(next.board).length,0);board=next.board}
 }
});
