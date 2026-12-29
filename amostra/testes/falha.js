// a corrida perdida recomeça sozinha
await J(()=>{document.getElementById('dlc').click();document.querySelectorAll('.ms')[+7].click()});let u='';for(let i=0;i<110;i++){await passa(30);const m=await J(()=>document.getElementById('obj').textContent),k=m.replace(/\d+/g,'');if(k!==u){u=k;log(i+'s',m)}if(i>5&&u.includes('Ganhe')&&globalThis.f_)break;if(/novo/.test(m))globalThis.f_=1}
