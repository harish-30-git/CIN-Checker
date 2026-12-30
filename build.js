const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^\uFEFF/,'');
const html=read('index.html').replace('<link rel="stylesheet" href="styles.css">',()=>'<style>\n'+read('styles.css')+'\n</style>').replace('<script src="validator.js"></script>',()=>'<script>\n'+read('validator.js')+'\n</script>').replace('<script src="registry.js"></script>',()=>'<script>\n'+read('registry.js')+'\n</script>').replace('<script src="app.js"></script>',()=>'<script>\n'+read('app.js')+'\n</script>');
const out=process.argv[2]||path.join(__dirname,'cin-checker.html');fs.writeFileSync(out,html);console.log('Built '+out);

