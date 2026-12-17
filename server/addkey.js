const c=require('crypto'),name=process.argv[2];if(!name)throw 'usage: node addkey.js Name';
const k=c.randomBytes(24).toString('hex');console.log('Give privately to '+name+': '+k+'\nAdd to KEYS: '+name+':'+c.createHash('sha256').update(k).digest('hex'));
