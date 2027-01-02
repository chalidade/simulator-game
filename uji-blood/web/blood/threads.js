// One shared heap, a private stack and runtime TLS for each instance.
export async function instantiate(module) {
  const memory = new WebAssembly.Memory({initial:1024,maximum:32768,shared:true})
  const app = (await WebAssembly.instantiate(module,{env:{memory}})).exports
  const count = crossOriginIsolated ? Math.max(1,Math.min(8,navigator.hardwareConcurrency >> 1)) : 1
  if (!app.pool_init || count === 1) return app
  const signal = app.pool_init(count)
  const workers = []
  function stop() { for (const worker of workers) worker.terminate() }
  try {
    await Promise.all(Array.from({length:count-1},()=>new Promise((resolve,reject)=>{
      const worker = new Worker(new URL('./thread.js',import.meta.url),{type:'module'})
      workers.push(worker)
      worker.onmessage = resolve
      worker.onerror = event => {
        stop()
        reject(Error(event.message))
      }
      const stack = app.malloc(1<<20), tls = app.malloc(app.__tls_size.value)
      if (!stack || !tls) throw Error('Worker allocation failed')
      worker.postMessage({module,memory,signal,stack:stack+(1<<20),tls})
    })))
  } catch (error) { stop(); throw error }
  return {...app,dispose(...args) {
    try { return app.dispose?.(...args) } finally { stop() }
  }}
}
