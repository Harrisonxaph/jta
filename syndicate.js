// Keep the original job indices stable for existing saves.
export const contacts=[
 ['Big Rott','🐕','Eastport','Dock dues',1850,'The Persian took my cut. Pick up his ledger at Dock 9 and bring it to my crew downtown.',[[675,91,'foot','Take the ledger',2],[550,100,'car','Cross the port'],[375,50,'quiet','Park by the court']]],
 ['The Persian','🐈','Casino Strip','House edge',2200,'Rott got the decoy. Take the real books to my villa before he comes back.',[[625,-9,'foot','Collect the books',2],[700,-50,'car','Take the bypass'],[625,-109,'walkout','Meet at the villa']]],
 ['Slick','🦊','Neon Club','False plates',2400,'I found a buyer for the getaway car. Grab the plates at the club and steal a ride from traffic.',[[575,-9,'foot','Collect new plates'],[350,0,'stolen','Bring stolen wheels',1],[200,100,'stolen','Drive to the port'],[200,124,'quiet','Deliver the car']]],
 ['Rusty','🐀','Palm Market','Special delivery',2750,'Those plates got traced. Move my supply case from the market to the farm via Timber Pass.',[[675,-9,'foot','Take the crate',3],[700,-100,'car','Enter Timber Pass'],[850,-100,'car','Clear the pass'],[775,-9,'walkout','Deliver to the farm']]],
 ['Sergeant Bones','🐕‍🦺','Police HQ','Inside dog',3050,'Rusty flipped. Help me expose the casino ring. Take the evidence to the airport and lose the corrupt patrol.',[[94,-75,'foot','Collect evidence'],[125,-100,'car','Take North Span',3],[350,-150,'car','Get to the expressway'],[223,-224,'walkout','Meet the witness']]],
 ['Don Biscuit','🐶','Ferry Pier','Last biscuit',4800,'Bones took our bait. Empty the casino vault, cross town and bring my share back to the pier.',[[625,-9,'foot','Grab the vault case',5],[400,0,'car','Escape downtown'],[125,0,'car','Cross Sunset Bridge'],[-6.5,6,'walkout','Return to Don']]]
]
export const story=contacts.map(([who,icon,area,name,reward,brief,stages])=>({who,icon,area,name,reward,brief,stages,points:stages.map(([x,z])=>[x,z])}))
