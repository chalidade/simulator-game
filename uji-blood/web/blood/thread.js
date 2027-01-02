onmessage = ({data:{module,memory,signal,stack,tls}}) => {
  const app = new WebAssembly.Instance(module,{env:{memory}}).exports
  app.__stack_pointer.value = stack
  app.__wasm_init_tls(tls)
  const word = new Int32Array(memory.buffer,signal,1)
  postMessage('ready')
  try {
    for (;;) Atomics.wait(word,0,app.pool_drain())
  } catch (error) {
    // Release the caller from a synchronous join before reporting the trap.
    app.pool_abort()
    throw error
  }
}
