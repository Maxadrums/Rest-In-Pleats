// node tri.mjs   triangles per building step, biggest first. No light, no files: takes a few seconds
process.env.TRI='1';const L=[],o=console.log;console.log=(...a)=>L.push(a.join(' '));(await import('./house.mjs')).make();L.filter(x=>/^\s*\d+ \w+$/.test(x)).sort((a,b)=>parseInt(b)-parseInt(a)).forEach(x=>o(x));
