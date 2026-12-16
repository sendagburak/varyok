// Discovery is untrusted. No accounts, attendance or shared secrets on UDP.
// Each endpoint derives a distinct TLS PSK from the two installation keys.
const crypto = require('node:crypto');
const dgram = require('node:dgram');
const os = require('node:os');
const tls = require('node:tls');
const {privateIP} = require('./schoolLan');

const PORT = 48743;
const SUITE = 'ECDHE-PSK-CHACHA20-POLY1305';
const options = {minVersion:'TLSv1.2', maxVersion:'TLSv1.2', ciphers:SUITE,
  secureOptions:crypto.constants.SSL_OP_NO_TICKET, handshakeTimeout:5000};
const validKey = s => typeof s === 'string' && /^[\w-]{43}$/.test(s)
  && Buffer.from(s,'base64url').toString('base64url') === s;
function identity(saved) {
  const key = saved ? crypto.createPrivateKey({key:saved,format:'jwk'})
    : crypto.generateKeyPairSync('x25519').privateKey;
  const jwk = key.export({format:'jwk'});
  function derive(other,role) {
    if (!validKey(other) || other === jwk.x) throw Error('Kimlik geçersiz.');
    const publicKey = crypto.createPublicKey({key:{kty:'OKP',crv:'X25519',x:other},format:'jwk'});
    const secret = crypto.diffieHellman({privateKey:key,publicKey});
    const info = 'VarYok/v2/'+role+'/'+[other,jwk.x].sort().join('/');
    const bytes = Buffer.from(crypto.hkdfSync('sha256',secret,'',info,36));
    return {psk:bytes.subarray(0,32),code:bytes.subarray(32).toString('hex').toUpperCase()};
  }
  return {jwk,id:jwk.x,derive};
}

function discover({host,id,role,port=PORT,loopback=false,receive,error}) {
  const udp=dgram.createSocket('udp4');
  let ready=false, timer;
  function send(addr,p,packet) {
    if(ready)udp.send(Buffer.from(JSON.stringify(packet)),p,addr,()=>{});
  }
  function announce() {
    const targets=new Set(loopback?['127.0.0.1']:['255.255.255.255']);
    if(!loopback)for(const nic of Object.values(os.networkInterfaces()).flat()) {
      if(!nic || nic.internal || !privateIP(nic.address) || !nic.netmask)continue;
      const mask=nic.netmask.split('.');
      targets.add(nic.address.split('.').map((n,i)=>Number(n)|(255-Number(mask[i]))).join('.'));
    }
    for(const address of targets)send(address,port,{v:'VarYok/2',role,id});
  }
  udp.on('message',(bytes,from)=>{
    if(!ready || bytes.length>256 || !privateIP(from.address))return;
    try {
      const msg=JSON.parse(bytes);
      if(msg?.v!=='VarYok/2'||!validKey(msg.id)||msg.id===id)return;
      if(host && ['board','viewer'].includes(msg.role)) {
        receive(msg,from.address);
        send(from.address,from.port,{v:'VarYok/2',role:'host',id});
      } else if(!host && msg.role==='host' && from.port===port)receive(msg,from.address);
    } catch { /* Drop malformed datagrams. */ }
  });
  udp.on('error',error);
  udp.bind(host?port:0,loopback?'127.0.0.1':'0.0.0.0',()=>{
    ready=true;
    if(!host) {
      try {udp.setBroadcast(true);announce();timer=setInterval(announce,loopback?250:4000);}
      catch {error();}
    }
  });
  return ()=>{ready=false;clearInterval(timer);try{udp.close();}catch{}};
}

// Exactly one bounded request and reply per authenticated channel.
function read(socket,limit,done) {
  const chunks=[];
  let size=0,finished=false;
  const deadline=setTimeout(()=>socket.destroy(),8000);
  socket.once('close',()=>clearTimeout(deadline));
  socket.on('data',chunk=>{
    size+=chunk.length;
    if(finished||size>limit)return socket.destroy();
    chunks.push(chunk);
    if(chunk.at(-1)!==10)return;
    finished=true;
    try {done(JSON.parse(Buffer.concat(chunks)));} catch {socket.destroy();}
  });
}
function listen({keys,lookup,handle,error,port=PORT,loopback=false}) {
  const sockets=new Set();
  const server=tls.createServer({...options,pskCallback(socket,id){
    try {
      const peer=lookup(id);
      if(!peer||!privateIP(socket.remoteAddress))return null;
      socket.device=id;
      return keys.derive(id,peer.role).psk;
    } catch {return null;}
  }},socket=>{
    socket.on('error',()=>{});
    if(!socket.device || socket.isSessionReused())return socket.destroy();
    read(socket,160000,request=>{
      const peer=lookup(socket.device);
      if(!peer)return socket.destroy();
      socket.end(JSON.stringify(handle(peer,request))+'\n');
    });
  });
  server.maxConnections=100;
  server.on('connection',s=>{sockets.add(s);s.once('close',()=>sockets.delete(s));});
  server.on('error',error);
  server.listen(port,loopback?'127.0.0.1':'0.0.0.0');
  return ()=>{for(const s of sockets)s.destroy();server.close();};
}
function call({keys,role,id,address,port=PORT},body) {
  return new Promise((resolve,reject)=>{
    const {psk}=keys.derive(id,role);
    // PSK-only suite: no X.509 certificate is involved. No other cipher is allowed.
    const socket=tls.connect({...options,host:address,port,rejectUnauthorized:false,
      pskCallback:()=>({identity:keys.id,psk})},()=>{
      if(socket.getCipher().name!==SUITE)return socket.destroy();
      socket.write(JSON.stringify(body)+'\n');
    });
    socket.once('error',reject);
    socket.once('close',()=>reject(Error('Ana idareye ulaşılamadı.')));
    read(socket,16*1024*1024,data=>{resolve(data);socket.end();});
  });
}
module.exports={identity,discover,listen,call};
