set -e; export PATH=/tmp/tb/llvm/bin:$PATH BLOOD_WASM_LD=/tmp/tb/llvm/bin/wasm-ld; cd /home/user/uji; node alat/data-blood.mjs; cd /tmp/tb/threeblood; rm -rf dist; tools/web/build /home/user/uji/sumber/blood; mkdir -p /home/user/uji/dist/blood; cp -r dist/* /home/user/uji/dist/blood/
sed -i "s#fetch('./app.wasm')#fetch(new URL('./app.wasm', import.meta.url))#" /home/user/uji/dist/blood/app.js
